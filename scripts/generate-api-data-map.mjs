import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_DIRS = ["app", "components", "hooks", "services", "lib"];
const EXCLUDED_DIRS = new Set(["node_modules", ".git", ".next"]);
const OUTPUT_FILE = path.join(repoRoot, "lib", "dev", "apiDataMap", "generatedData.ts");

const toPosix = (value) => value.split(path.sep).join("/");
const readText = (filePath) => fs.readFileSync(filePath, "utf8");

const walk = (dirPath, out = []) => {
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (EXCLUDED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath, out);
      continue;
    }
    if (/\.(ts|tsx)$/.test(entry.name)) out.push(fullPath);
  }
  return out;
};

const sourceFiles = SOURCE_DIRS.flatMap((dir) => walk(path.join(repoRoot, dir))).sort();

const pageRouteFromFile = (relativePath) => {
  const normalized = toPosix(relativePath);
  if (!normalized.startsWith("app/")) return null;
  if (normalized.endsWith("/page.tsx")) {
    const route = normalized
      .replace(/^app/, "")
      .replace(/\/page\.tsx$/, "") || "/";
    return route;
  }
  if (normalized === "app/page.tsx") return "/";
  if (normalized.includes("/route.ts")) {
    return normalized.replace(/^app/, "").replace(/\/route\.ts$/, "");
  }
  return null;
};

const classifyFile = (relativePath) => {
  const normalized = toPosix(relativePath);
  if (normalized.startsWith("app/api/") && normalized.endsWith("/route.ts")) return "api-route";
  if (normalized.startsWith("app/") && normalized.endsWith("/page.tsx")) return "page";
  if (normalized.startsWith("components/")) return "component";
  if (normalized.startsWith("hooks/")) return "hook";
  if (normalized.startsWith("services/firebase/")) return "firebase-service";
  if (normalized.startsWith("services/")) return "service";
  if (normalized.startsWith("lib/firebase/")) return "firebase-lib";
  return "module";
};

const moduleFromPath = (relativePath) => {
  const normalized = toPosix(relativePath);
  if (normalized.startsWith("app/api/")) return normalized.split("/")[2] || "api";
  const parts = normalized.split("/");
  const directModule = parts[1] || parts[0];
  const fileName = path.basename(normalized);
  if (fileName.includes("order")) return "orders";
  if (fileName.includes("product")) return "products";
  if (fileName.includes("customer")) return "customers";
  if (fileName.includes("supplier")) return "suppliers";
  if (fileName.includes("payment")) return "payment-agents";
  if (fileName.includes("recycle")) return "recycle-bin";
  if (fileName.includes("reference")) return "reference-records";
  if (fileName.includes("auth")) return "auth";
  if (fileName.includes("dashboard")) return "dashboard";
  if (fileName.includes("settings")) return "settings";
  return directModule;
};

const fileInfo = new Map();
for (const filePath of sourceFiles) {
  const relativePath = toPosix(path.relative(repoRoot, filePath));
  fileInfo.set(relativePath, {
    filePath,
    relativePath,
    routePath: pageRouteFromFile(relativePath),
    fileType: classifyFile(relativePath),
    module: moduleFromPath(relativePath),
    content: readText(filePath),
  });
}

const pathHelperPattern = /export const (\w+) = \(([^)]*)\) => `([^`]+)`;/g;
const pathHelpers = new Map();
const pathsFile = fileInfo.get("lib/firebase/paths.ts");
if (pathsFile) {
  let match;
  while ((match = pathHelperPattern.exec(pathsFile.content))) {
    const [, name, params, template] = match;
    pathHelpers.set(name, {
      name,
      params: params.split(",").map((part) => part.trim().split(":")[0]).filter(Boolean),
      template,
    });
  }
}

const resolveHelperExpression = (template) => {
  let resolved = template;
  let changed = true;
  while (changed) {
    changed = false;
    for (const helper of pathHelpers.values()) {
      const helperCallPattern = new RegExp(`\\$\\{${helper.name}\\(([^)]*)\\)\\}`, "g");
      resolved = resolved.replace(helperCallPattern, (_, args) => {
        changed = true;
        const argNames = args.split(",").map((part) => part.trim()).filter(Boolean);
        let nested = helper.template;
        helper.params.forEach((param, index) => {
          const argName = argNames[index] || param;
          nested = nested.replace(new RegExp(`\\$\\{${param}\\}`, "g"), `{${argName}}`);
        });
        return nested;
      });
    }
  }
  return resolved.replace(/\$\{([^}]+)\}/g, "{\$1}");
};

const resolvedPaths = new Map();
for (const helper of pathHelpers.values()) {
  let template = helper.template;
  helper.params.forEach((param) => {
    template = template.replace(new RegExp(`\\$\\{${param}\\}`, "g"), `{${param}}`);
  });
  resolvedPaths.set(helper.name, resolveHelperExpression(template));
}

const mapperFieldBlocks = new Map();
const mapperFunctionPattern = /export const (\w+(?:FromFirestore|ToFirestore)) = .*?=>/g;

const findMatchingBrace = (text, openIndex) => {
  let depth = 0;
  let inString = false;
  let stringChar = "";
  for (let index = openIndex; index < text.length; index += 1) {
    const char = text[index];
    const prev = text[index - 1];
    if (inString) {
      if (char === stringChar && prev !== "\\") {
        inString = false;
        stringChar = "";
      }
      continue;
    }
    if (char === "'" || char === '"' || char === "`") {
      inString = true;
      stringChar = char;
      continue;
    }
    if (char === "{") depth += 1;
    if (char === "}") {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  return -1;
};

const extractFieldsFromObjectLiteral = (text, parentPath = "") => {
  const fields = new Set();
  let index = 0;
  while (index < text.length) {
    const keyMatch = text.slice(index).match(/([A-Za-z_][A-Za-z0-9_]*)\s*:/);
    if (!keyMatch || keyMatch.index === undefined) break;
    index += keyMatch.index;
    const key = keyMatch[1];
    const absolutePath = parentPath ? `${parentPath}.${key}` : key;
    fields.add(absolutePath);
    const colonIndex = index + keyMatch[0].lastIndexOf(":");
    let valueStart = colonIndex + 1;
    while (/\s/.test(text[valueStart] || "")) valueStart += 1;
    if (text[valueStart] === "{") {
      const closeIndex = findMatchingBrace(text, valueStart);
      if (closeIndex > valueStart) {
        const nested = text.slice(valueStart + 1, closeIndex);
        extractFieldsFromObjectLiteral(nested, absolutePath).forEach((field) => fields.add(field));
        index = closeIndex + 1;
        continue;
      }
    }
    const mapObjectMatch = text.slice(valueStart).match(/=>\s*\(\s*\{/);
    if (mapObjectMatch && mapObjectMatch.index !== undefined && mapObjectMatch.index < 80) {
      const openIndex = valueStart + mapObjectMatch.index + mapObjectMatch[0].lastIndexOf("{");
      const closeIndex = findMatchingBrace(text, openIndex);
      if (closeIndex > openIndex) {
        const nested = text.slice(openIndex + 1, closeIndex);
        extractFieldsFromObjectLiteral(nested, `${absolutePath}[]`).forEach((field) => fields.add(field));
        index = closeIndex + 1;
        continue;
      }
    }
    index = valueStart + 1;
  }
  return fields;
};

if (pathsFile) {
  const mappersFile = fileInfo.get("lib/firebase/mappers.ts");
  if (mappersFile) {
    let match;
    while ((match = mapperFunctionPattern.exec(mappersFile.content))) {
      const name = match[1];
      const bodyStart = mappersFile.content.indexOf("{", match.index + match[0].length - 2);
      if (bodyStart < 0) continue;
      const bodyEnd = findMatchingBrace(mappersFile.content, bodyStart);
      if (bodyEnd < 0) continue;
      const block = mappersFile.content.slice(bodyStart, bodyEnd + 1);
      const objectStart = block.indexOf("{", block.indexOf("return"));
      if (objectStart < 0) continue;
      const objectEnd = findMatchingBrace(block, objectStart);
      if (objectEnd < 0) continue;
      const objectLiteral = block.slice(objectStart + 1, objectEnd);
      mapperFieldBlocks.set(name, Array.from(extractFieldsFromObjectLiteral(objectLiteral)).sort());
    }
  }
}

const stripExtension = (value) => value.replace(/\.(ts|tsx)$/, "");
const resolveImportTarget = (sourceRelativePath, importPath) => {
  const sourceDir = path.dirname(sourceRelativePath);
  const candidates = [];
  if (importPath.startsWith("@/")) {
    const base = importPath.slice(2);
    candidates.push(`${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`);
  } else if (importPath.startsWith(".")) {
    const base = toPosix(path.normalize(path.join(sourceDir, importPath)));
    candidates.push(`${stripExtension(base)}.ts`, `${stripExtension(base)}.tsx`, `${stripExtension(base)}/index.ts`, `${stripExtension(base)}/index.tsx`);
  }
  return candidates.find((candidate) => fileInfo.has(toPosix(candidate))) || null;
};

const parseImports = (content) => {
  const results = [];
  const importPattern = /import\s+(.+?)\s+from\s+["'](.+?)["'];/gs;
  let match;
  while ((match = importPattern.exec(content))) {
    results.push({ clause: match[1], path: match[2] });
  }
  return results;
};

const parseFunctions = (content, relativePath) => {
  const functions = [];
  const lines = content.split(/\r?\n/);
  const patterns = [
    /^\s*export\s+async\s+function\s+([A-Za-z0-9_]+)/,
    /^\s*export\s+function\s+([A-Za-z0-9_]+)/,
    /^\s*async\s+function\s+([A-Za-z0-9_]+)/,
    /^\s*function\s+([A-Za-z0-9_]+)/,
    /^\s*(?:export\s+)?const\s+([A-Za-z0-9_]+)\s*=\s*(?:async\s*)?\(/,
  ];
  lines.forEach((line, index) => {
    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) {
        functions.push({ name: match[1], line: index + 1, file: relativePath });
        break;
      }
    }
  });
  return functions;
};

const findEnclosingFunction = (functions, lineNumber) => {
  let current = null;
  for (const fn of functions) {
    if (fn.line <= lineNumber) current = fn;
    else break;
  }
  return current;
};

const extractObjectLiteralSnippet = (text, anchorIndex) => {
  const braceIndex = text.indexOf("{", anchorIndex);
  if (braceIndex < 0) return null;
  const closeIndex = findMatchingBrace(text, braceIndex);
  if (closeIndex < 0) return null;
  return text.slice(braceIndex + 1, closeIndex);
};

const directObjectFields = (snippet) => {
  if (!snippet) return [];
  return Array.from(extractFieldsFromObjectLiteral(snippet)).sort();
};

const operationPattern = /\b(getDocs|getDoc|setDoc|addDoc|deleteDoc|runTransaction|tx\.set|tx\.delete|tx\.get)\s*\(/g;
const mapperReferencePattern = /\b([A-Za-z0-9_]+(?:FromFirestore|ToFirestore))\b/g;

const nodes = [];
const edges = [];
const nodeById = new Map();

const addNode = (node) => {
  if (nodeById.has(node.id)) return nodeById.get(node.id);
  nodeById.set(node.id, node);
  nodes.push(node);
  return node;
};

const addEdge = (edge) => {
  const id = edge.id || `${edge.source}->${edge.target}:${edge.kind}:${edges.length}`;
  edges.push({ ...edge, id });
};

for (const file of fileInfo.values()) {
  addNode({
    id: `file:${file.relativePath}`,
    label: path.basename(file.relativePath),
    kind: file.fileType,
    module: file.module,
    filePath: file.relativePath,
    routePath: file.routePath,
  });
}

const functionsByFile = new Map();
for (const file of fileInfo.values()) {
  const functions = parseFunctions(file.content, file.relativePath);
  functionsByFile.set(file.relativePath, functions);
  for (const fn of functions) {
    addNode({
      id: `function:${file.relativePath}:${fn.name}`,
      label: fn.name,
      kind: file.fileType === "api-route" ? "backend-function" : file.fileType === "firebase-service" ? "backend-function" : "frontend-function",
      module: file.module,
      filePath: file.relativePath,
      functionName: fn.name,
      routePath: file.routePath,
    });
    addEdge({
      source: `file:${file.relativePath}`,
      target: `function:${file.relativePath}:${fn.name}`,
      kind: "contains",
      sourceFile: file.relativePath,
      destinationFile: file.relativePath,
      destinationFunction: fn.name,
    });
  }
}

for (const file of fileInfo.values()) {
  const imports = parseImports(file.content);
  for (const imported of imports) {
    const target = resolveImportTarget(file.relativePath, imported.path);
    if (!target) continue;
    addEdge({
      source: `file:${file.relativePath}`,
      target: `file:${target}`,
      kind: "calls",
      sourceFile: file.relativePath,
      destinationFile: target,
      metadata: { importPath: imported.path },
    });
  }
}

const operationSummaries = [];
const collectionUsage = new Map();

for (const file of fileInfo.values()) {
  const functions = functionsByFile.get(file.relativePath) || [];
  const lines = file.content.split(/\r?\n/);
  let match;
  while ((match = operationPattern.exec(file.content))) {
    const token = match[1];
    const index = match.index;
    const lineNumber = file.content.slice(0, index).split(/\r?\n/).length;
    const line = lines[lineNumber - 1] || "";
    const context = lines.slice(Math.max(0, lineNumber - 3), Math.min(lines.length, lineNumber + 4)).join("\n");
    const fn = findEnclosingFunction(functions, lineNumber);
    const helperNames = Array.from(context.matchAll(/\b([A-Za-z0-9_]+Path)\s*\(/g)).map((entry) => entry[1]);
    const helperName = helperNames[0] || null;
    const pathTemplate = helperName ? resolvedPaths.get(helperName) || helperName : "unknown";
    const isDocPath = /\bdoc\s*\(/.test(context);
    const dbOperation = token === "getDoc" || token === "getDocs" || token === "tx.get"
      ? "READ"
      : token === "addDoc"
        ? "WRITE"
        : token === "deleteDoc" || token === "tx.delete"
          ? "DELETE"
          : /\bmerge:\s*true\b/.test(context)
            ? "UPDATE"
            : token === "runTransaction"
              ? "UPDATE"
              : "WRITE";

    const routeMethodMatch = file.fileType === "api-route" ? file.content.match(/export async function (GET|POST|PUT|PATCH|DELETE)/) : null;
    const routeMethod = routeMethodMatch?.[1] || null;

    const mapperRefs = Array.from(new Set(Array.from(context.matchAll(mapperReferencePattern)).map((entry) => entry[1])));
    const mappedFields = mapperRefs.flatMap((name) => mapperFieldBlocks.get(name) || []);
    const directFields = dbOperation === "READ" ? [] : directObjectFields(extractObjectLiteralSnippet(context, context.indexOf(token)));
    const fields = Array.from(new Set([...mappedFields, ...directFields])).sort();

    const collectionNodeId = `collection:${pathTemplate}${isDocPath ? "/{documentId}" : ""}`;
    addNode({
      id: collectionNodeId,
      label: pathTemplate.split("/").slice(-1)[0] || pathTemplate,
      kind: "firebase-collection",
      module: file.module,
      firebasePath: `${pathTemplate}${isDocPath ? "/{documentId}" : ""}`,
    });

    const sourceFunctionId = fn ? `function:${file.relativePath}:${fn.name}` : `file:${file.relativePath}`;
    addEdge({
      source: sourceFunctionId,
      target: collectionNodeId,
      kind: dbOperation.toLowerCase(),
      sourceFile: file.relativePath,
      sourceFunction: fn?.name || null,
      routePath: file.routePath,
      httpMethod: routeMethod,
      dbOperation,
      firebasePath: `${pathTemplate}${isDocPath ? "/{documentId}" : ""}`,
      destinationFile: null,
    });

    for (const field of fields) {
      const fieldNodeId = `field:${pathTemplate}:${field}`;
      addNode({
        id: fieldNodeId,
        label: field,
        kind: "db-field",
        module: file.module,
        firebasePath: `${pathTemplate}.${field}`,
      });
      addEdge({
        source: collectionNodeId,
        target: fieldNodeId,
        kind: dbOperation === "READ" ? "reads" : dbOperation === "DELETE" ? "deletes" : "writes",
        sourceFile: file.relativePath,
        sourceFunction: fn?.name || null,
        routePath: file.routePath,
        httpMethod: routeMethod,
        dbOperation,
        firebasePath: `${pathTemplate}${isDocPath ? "/{documentId}" : ""}`,
        fieldName: field,
      });
      addEdge({
        source: fieldNodeId,
        target: sourceFunctionId,
        kind: dbOperation === "READ" ? "reads" : dbOperation === "DELETE" ? "deletes" : "writes",
        sourceFile: file.relativePath,
        sourceFunction: fn?.name || null,
        routePath: file.routePath,
        httpMethod: routeMethod,
        dbOperation,
        firebasePath: `${pathTemplate}${isDocPath ? "/{documentId}" : ""}`,
        fieldName: field,
        destinationFunction: fn?.name || null,
        destinationFile: file.relativePath,
      });
    }

    operationSummaries.push({
      file: file.relativePath,
      functionName: fn?.name || null,
      routePath: file.routePath,
      httpMethod: routeMethod,
      dbOperation,
      firebasePath: `${pathTemplate}${isDocPath ? "/{documentId}" : ""}`,
      fields,
      mapperRefs,
      lineNumber,
    });
    collectionUsage.set(collectionNodeId, (collectionUsage.get(collectionNodeId) || 0) + 1);
  }
}

for (const file of fileInfo.values()) {
  if (file.fileType !== "api-route") continue;
  const routePath = file.routePath || "";
  const routeNodeId = `api:${routePath}`;
  const methods = Array.from(file.content.matchAll(/export async function (GET|POST|PUT|PATCH|DELETE)/g)).map((entry) => entry[1]);
  addNode({
    id: routeNodeId,
    label: routePath,
    kind: "api-route",
    module: file.module,
    filePath: file.relativePath,
    routePath,
    metadata: { methods },
  });
  const functions = functionsByFile.get(file.relativePath) || [];
  for (const fn of functions) {
    addEdge({
      source: routeNodeId,
      target: `function:${file.relativePath}:${fn.name}`,
      kind: "contains",
      sourceFile: file.relativePath,
      destinationFile: file.relativePath,
      destinationFunction: fn.name,
      routePath,
      httpMethod: methods.find((method) => method === fn.name) || null,
    });
  }
}

const apiDetails = [];
for (const file of fileInfo.values()) {
  if (file.fileType !== "api-route") continue;
  const methods = Array.from(file.content.matchAll(/export async function (GET|POST|PUT|PATCH|DELETE)/g)).map((entry) => entry[1]);
  const responseFieldMatches = Array.from(file.content.matchAll(/NextResponse\.json\(\s*\{([\s\S]*?)\}\s*,?/g));
  const responseFields = Array.from(new Set(responseFieldMatches.flatMap((entry) => directObjectFields(entry[1]))));
  const payloadBlockMatch = file.content.match(/const payload = \{([\s\S]*?)\n\s*\};/);
  const payloadFields = payloadBlockMatch ? Array.from(extractFieldsFromObjectLiteral(payloadBlockMatch[1])).sort() : [];
  apiDetails.push({
    routePath: file.routePath,
    methods,
    requestFields: Array.from(new Set(Array.from(file.content.matchAll(/request\.json\(\)|request\.headers\.get\(["']([^"']+)["']\)/g)).map((entry) => entry[1] || "body"))),
    responseFields: Array.from(new Set([...responseFields, ...payloadFields])).sort(),
    filePath: file.relativePath,
  });
}

const generated = {
  generatedAt: new Date().toISOString(),
  summary: {
    totalApis: apiDetails.length,
    totalReadOperations: operationSummaries.filter((entry) => entry.dbOperation === "READ").length,
    totalWriteOperations: operationSummaries.filter((entry) => entry.dbOperation !== "READ").length,
    totalCollections: Array.from(nodeById.values()).filter((node) => node.kind === "firebase-collection").length,
    totalFields: Array.from(nodeById.values()).filter((node) => node.kind === "db-field").length,
    uncertainFlows: operationSummaries.filter((entry) => entry.firebasePath.includes("unknown")).length,
  },
  apis: apiDetails,
  operations: operationSummaries,
  nodes,
  edges,
  unresolved: operationSummaries
    .filter((entry) => entry.firebasePath.includes("unknown") || entry.fields.length === 0)
    .map((entry) => ({
      file: entry.file,
      functionName: entry.functionName,
      reason: entry.firebasePath.includes("unknown") ? "Could not confidently resolve Firebase path helper." : "Could not confidently resolve mapped fields.",
      dbOperation: entry.dbOperation,
      lineNumber: entry.lineNumber,
    })),
};

fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
fs.writeFileSync(
  OUTPUT_FILE,
  `export const apiDataMap = ${JSON.stringify(generated, null, 2)} as const;\n`,
  "utf8",
);

console.log(JSON.stringify(generated.summary, null, 2));
