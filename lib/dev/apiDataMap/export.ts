type RawDataNode = {
  id: string;
  label: string;
  kind: string;
  module?: string;
  filePath?: string;
  routePath?: string | null;
  firebasePath?: string;
  functionName?: string;
  metadata?: Record<string, unknown>;
};

type RawDataEdge = {
  id: string;
  source: string;
  target: string;
  kind: string;
  sourceFile?: string | null;
  sourceFunction?: string | null;
  routePath?: string | null;
  httpMethod?: string | null;
  dbOperation?: string | null;
  firebasePath?: string | null;
  fieldName?: string | null;
  destinationFunction?: string | null;
  destinationFile?: string | null;
  metadata?: Record<string, unknown>;
};

type RawDataMap = {
  generatedAt?: string;
  summary?: {
    totalApis?: number;
    totalReadOperations?: number;
    totalWriteOperations?: number;
    totalCollections?: number;
    totalFields?: number;
    uncertainFlows?: number;
  };
  nodes: RawDataNode[];
  edges: RawDataEdge[];
  unresolved?: Array<Record<string, unknown>>;
};

export type ExportDataMapNode = {
  id: string;
  type: string;
  name: string;
  file: string | null;
  function: string | null;
  route: string | null;
  method: string | null;
  collection: string | null;
  documentPath: string | null;
  field: string | null;
};

export type ExportDataMapConnection = {
  id: string;
  operation: "READ" | "WRITE" | "UPDATE" | "DELETE";
  sourceNodeId: string;
  targetNodeId: string;
  sourceFile: string | null;
  sourceFunction: string | null;
  apiRoute: string | null;
  httpMethod: string | null;
  firebaseOperation: "READ" | "WRITE" | "UPDATE" | "DELETE";
  collection: string | null;
  documentPath: string | null;
  field: string | null;
  destinationFile: string | null;
  destinationFunction: string | null;
  destinationPage: string | null;
  confidence: "resolved" | "partial" | "unresolved";
};

export type ExportDataMapFlow = {
  id: string;
  operation: "READ" | "WRITE" | "UPDATE" | "DELETE";
  path: string[];
  description: string;
  field: string | null;
  collection: string | null;
  documentPath: string | null;
  confidence: "resolved" | "partial" | "unresolved";
  kind: "operation" | "lifecycle";
};

export type ExportDataMap = {
  summary: {
    generatedAt: string;
    totalApis: number;
    totalReads: number;
    totalWrites: number;
    totalUpdates: number;
    totalDeletes: number;
    totalCollections: number;
    totalFields: number;
    totalUnresolved: number;
  };
  nodes: ExportDataMapNode[];
  connections: ExportDataMapConnection[];
  flows: ExportDataMapFlow[];
  unresolved: Array<Record<string, unknown>>;
};

type ContextDetails = {
  pageLabel: string | null;
  pageRoute: string | null;
  apiLabel: string | null;
  apiRoute: string | null;
  apiMethod: string | null;
  inferred: boolean;
};

const OPERATION_VALUES = new Set(["READ", "WRITE", "UPDATE", "DELETE"]);
const SUPPORT_EDGE_KINDS = new Set(["contains", "calls"]);

const nodeTypeFromKind = (kind: string) => {
  if (kind === "page") return "page";
  if (kind === "component") return "component";
  if (kind === "hook") return "hook";
  if (kind === "service") return "frontend-service";
  if (kind === "frontend-function") return "frontend-function";
  if (kind === "api-route") return "api";
  if (kind === "firebase-service" || kind === "backend-function") return "backend-function";
  if (kind === "firebase-collection") return "firebase-path";
  if (kind === "db-field") return "field";
  return kind;
};

const prettifyRouteLabel = (route: string | null | undefined) => {
  if (!route) return null;
  if (route === "/") return "Home Page";
  const last = route.split("/").filter(Boolean).pop() || route;
  return `${last.replace(/-/g, " ").replace(/\b\w/g, (value) => value.toUpperCase())} Page`;
};

const prettifyFileLabel = (filePath: string | null | undefined) => {
  if (!filePath) return null;
  const fileName = filePath.split("/").pop() || filePath;
  return fileName.replace(/\.(ts|tsx)$/, "");
};

const formatFunctionLabel = (functionName: string | null | undefined) => (functionName ? `${functionName}()` : null);

const formatApiLabel = (method: string | null | undefined, route: string | null | undefined) => {
  if (!route) return null;
  return method ? `${method} ${route}` : route;
};

const parseCollectionFromPath = (firebasePath: string | null | undefined) => {
  if (!firebasePath) return null;
  const segments = firebasePath.split("/").filter(Boolean);
  if (segments.length === 0) return null;
  if (segments.length % 2 === 0) return segments[segments.length - 2] || null;
  return segments[segments.length - 1] || null;
};

const formatFieldPath = (documentPath: string | null | undefined, field: string | null | undefined) => {
  if (!documentPath) return field || null;
  return field ? `${documentPath}.${field}` : documentPath;
};

const createSupportAdjacency = (edges: RawDataEdge[]) => {
  const adjacency = new Map<string, string[]>();
  edges.forEach((edge) => {
    if (!SUPPORT_EDGE_KINDS.has(edge.kind)) return;
    const sourceList = adjacency.get(edge.source) || [];
    sourceList.push(edge.target);
    adjacency.set(edge.source, sourceList);
    const targetList = adjacency.get(edge.target) || [];
    targetList.push(edge.source);
    adjacency.set(edge.target, targetList);
  });
  return adjacency;
};

const findNearestNode = (
  startIds: string[],
  adjacency: Map<string, string[]>,
  nodesById: Map<string, RawDataNode>,
  predicate: (node: RawDataNode) => boolean,
): { node: RawDataNode | null; inferred: boolean } => {
  const queue = startIds.filter(Boolean).map((id) => ({ id, depth: 0 }));
  const visited = new Set(queue.map((entry) => entry.id));
  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) break;
    const node = nodesById.get(current.id);
    if (node && predicate(node)) {
      return { node, inferred: current.depth > 0 };
    }
    (adjacency.get(current.id) || []).forEach((nextId) => {
      if (visited.has(nextId)) return;
      visited.add(nextId);
      queue.push({ id: nextId, depth: current.depth + 1 });
    });
  }
  return { node: null, inferred: false };
};

const dedupePath = (parts: Array<string | null | undefined>) => {
  const filtered = parts.filter((part): part is string => Boolean(part && part.trim()));
  return filtered.filter((part, index) => index === 0 || filtered[index - 1] !== part);
};

const confidenceFrom = (resolvedPath: boolean, inferredContext: boolean, hasField: boolean) => {
  if (!resolvedPath) return "unresolved" as const;
  if (inferredContext || !hasField) return "partial" as const;
  return "resolved" as const;
};

export function buildExportDataMap(rawData: RawDataMap): ExportDataMap {
  const nodesById = new Map(rawData.nodes.map((node) => [node.id, node]));
  const supportAdjacency = createSupportAdjacency(rawData.edges);
  const fileNodesByPath = new Map(
    rawData.nodes
      .filter((node) => Boolean(node.filePath))
      .map((node) => [node.filePath!, node]),
  );

  const resolveContext = (edge: RawDataEdge): ContextDetails => {
    const sourceFunctionNode = nodesById.get(edge.source);
    const fallbackFunctionNode = sourceFunctionNode?.functionName ? sourceFunctionNode : null;
    const sourceFileNode = edge.sourceFile ? fileNodesByPath.get(edge.sourceFile) || null : null;
    const startIds = [
      edge.source,
      sourceFileNode?.id || "",
    ].filter(Boolean);
    const nearestPage = findNearestNode(
      startIds,
      supportAdjacency,
      nodesById,
      (node) => node.kind === "page",
    );
    const nearestApi = findNearestNode(
      startIds,
      supportAdjacency,
      nodesById,
      (node) => node.kind === "api-route",
    );

    const pageNode = sourceFileNode?.kind === "page" ? sourceFileNode : nearestPage.node;
    const apiNode = edge.routePath
      ? rawData.nodes.find((node) => node.kind === "api-route" && node.routePath === edge.routePath) || nearestApi.node
      : nearestApi.node;
    const apiMethod = edge.httpMethod || (Array.isArray(apiNode?.metadata?.methods) ? String(apiNode?.metadata?.methods?.[0] || "") : null) || null;

    return {
      pageLabel: prettifyRouteLabel(pageNode?.routePath) || prettifyFileLabel(pageNode?.filePath) || null,
      pageRoute: pageNode?.routePath || null,
      apiLabel: formatApiLabel(apiMethod, edge.routePath || apiNode?.routePath || null),
      apiRoute: edge.routePath || apiNode?.routePath || null,
      apiMethod,
      inferred: nearestPage.inferred || nearestApi.inferred,
    };
  };

  const operationCounts = rawData.edges.reduce(
    (counts, edge) => {
      if (!edge.dbOperation || !OPERATION_VALUES.has(edge.dbOperation)) return counts;
      counts[edge.dbOperation as "READ" | "WRITE" | "UPDATE" | "DELETE"] += 1;
      return counts;
    },
    { READ: 0, WRITE: 0, UPDATE: 0, DELETE: 0 },
  );

  const nodes: ExportDataMapNode[] = rawData.nodes.map((node) => ({
    id: node.id,
    type: nodeTypeFromKind(node.kind),
    name: node.label,
    file: node.filePath || null,
    function: node.functionName || null,
    route: node.routePath || null,
    method: node.kind === "api-route" && Array.isArray(node.metadata?.methods) && node.metadata.methods.length > 0
      ? String(node.metadata.methods[0])
      : null,
    collection: node.kind === "firebase-collection" || node.kind === "db-field" ? parseCollectionFromPath(node.firebasePath) : null,
    documentPath: node.kind === "firebase-collection" || node.kind === "db-field" ? node.firebasePath || null : null,
    field: node.kind === "db-field" ? node.label : null,
  }));

  const fieldFunctionEdges = rawData.edges.filter(
    (edge) =>
      Boolean(edge.fieldName) &&
      Boolean(edge.dbOperation) &&
      OPERATION_VALUES.has(edge.dbOperation || "") &&
      edge.target.startsWith("function:"),
  );

  const fieldOnlyEdgeKeys = new Set(
    fieldFunctionEdges.map((edge) => `${edge.dbOperation}:${edge.sourceFile || ""}:${edge.sourceFunction || ""}:${edge.firebasePath || ""}:${edge.fieldName || ""}`),
  );

  const connections: ExportDataMapConnection[] = [];

  fieldFunctionEdges.forEach((edge) => {
    const operation = edge.dbOperation as "READ" | "WRITE" | "UPDATE" | "DELETE";
    const context = resolveContext(edge);
    const resolvedPath = Boolean(edge.firebasePath && edge.firebasePath !== "unknown");
    const fieldNode = nodesById.get(edge.source);
    const targetFunctionNode = nodesById.get(edge.target);
    const documentPath = edge.firebasePath || null;
    const field = edge.fieldName || fieldNode?.label || null;
    const confidence = confidenceFrom(resolvedPath, context.inferred, Boolean(field));
    const sourceNodeId = operation === "READ" ? edge.source : edge.target;
    const targetNodeId = operation === "READ" ? edge.target : edge.source;

    connections.push({
      id: `connection:${edge.id}`,
      operation,
      sourceNodeId,
      targetNodeId,
      sourceFile: edge.sourceFile || null,
      sourceFunction: edge.sourceFunction || targetFunctionNode?.functionName || null,
      apiRoute: context.apiRoute,
      httpMethod: context.apiMethod,
      firebaseOperation: operation,
      collection: parseCollectionFromPath(documentPath),
      documentPath,
      field,
      destinationFile: operation === "READ" ? edge.destinationFile || targetFunctionNode?.filePath || null : fieldNode?.filePath || null,
      destinationFunction: operation === "READ" ? edge.destinationFunction || targetFunctionNode?.functionName || null : null,
      destinationPage: operation === "READ" ? context.pageLabel : null,
      confidence,
    });
  });

  rawData.edges
    .filter((edge) => Boolean(edge.dbOperation) && OPERATION_VALUES.has(edge.dbOperation || ""))
    .forEach((edge) => {
      const key = `${edge.dbOperation}:${edge.sourceFile || ""}:${edge.sourceFunction || ""}:${edge.firebasePath || ""}:`;
      const hasFieldConnection = Array.from(fieldOnlyEdgeKeys).some((entry) => entry.startsWith(key));
      if (hasFieldConnection) return;
      const operation = edge.dbOperation as "READ" | "WRITE" | "UPDATE" | "DELETE";
      const context = resolveContext(edge);
      const resolvedPath = Boolean(edge.firebasePath && edge.firebasePath !== "unknown");
      const confidence = confidenceFrom(resolvedPath, context.inferred, false);
      connections.push({
        id: `connection:${edge.id}`,
        operation,
        sourceNodeId: edge.source,
        targetNodeId: edge.target,
        sourceFile: edge.sourceFile || null,
        sourceFunction: edge.sourceFunction || null,
        apiRoute: context.apiRoute,
        httpMethod: context.apiMethod,
        firebaseOperation: operation,
        collection: parseCollectionFromPath(edge.firebasePath),
        documentPath: edge.firebasePath || null,
        field: null,
        destinationFile: edge.destinationFile || null,
        destinationFunction: edge.destinationFunction || null,
        destinationPage: operation === "READ" ? context.pageLabel : null,
        confidence,
      });
    });

  const flows: ExportDataMapFlow[] = connections.map((connection) => {
    const sourceNode = nodes.find((node) => node.id === connection.sourceNodeId) || null;
    const targetNode = nodes.find((node) => node.id === connection.targetNodeId) || null;
    const fieldPath = formatFieldPath(connection.documentPath, connection.field);
    const operationPath =
      connection.operation === "READ"
        ? dedupePath([
            fieldPath,
            formatFunctionLabel(connection.destinationFunction || sourceNode?.function),
            formatApiLabel(connection.httpMethod, connection.apiRoute),
            connection.destinationPage,
          ])
        : dedupePath([
            sourceNode?.route ? prettifyRouteLabel(sourceNode.route) : prettifyRouteLabel(connection.destinationPage),
            formatFunctionLabel(connection.sourceFunction || sourceNode?.function),
            formatApiLabel(connection.httpMethod, connection.apiRoute),
            connection.operation,
            fieldPath,
          ]);

    const description =
      connection.operation === "READ"
        ? `${operationPath.join(" -> ")}`
        : `${operationPath.join(" -> ")}`;

    return {
      id: `flow:${connection.id}`,
      operation: connection.operation,
      path: operationPath,
      description,
      field: connection.field,
      collection: connection.collection,
      documentPath: connection.documentPath,
      confidence: connection.confidence,
      kind: "operation",
    };
  });

  const connectionsByField = new Map<string, { writes: ExportDataMapConnection[]; reads: ExportDataMapConnection[] }>();
  connections.forEach((connection) => {
    const fieldPath = formatFieldPath(connection.documentPath, connection.field);
    if (!fieldPath) return;
    const current = connectionsByField.get(fieldPath) || { writes: [], reads: [] };
    if (connection.operation === "READ") current.reads.push(connection);
    else current.writes.push(connection);
    connectionsByField.set(fieldPath, current);
  });

  connectionsByField.forEach((entry, fieldPath) => {
    entry.writes.forEach((writeConnection) => {
      entry.reads.forEach((readConnection) => {
        const path = dedupePath([
          prettifyRouteLabel(writeConnection.destinationPage) || null,
          formatFunctionLabel(writeConnection.sourceFunction),
          fieldPath,
          formatFunctionLabel(readConnection.destinationFunction || readConnection.sourceFunction),
          readConnection.destinationPage,
        ]);
        flows.push({
          id: `lifecycle:${writeConnection.id}:${readConnection.id}`,
          operation: writeConnection.operation,
          path,
          description: path.join(" -> "),
          field: writeConnection.field,
          collection: writeConnection.collection,
          documentPath: writeConnection.documentPath,
          confidence:
            writeConnection.confidence === "resolved" && readConnection.confidence === "resolved"
              ? "resolved"
              : writeConnection.confidence === "unresolved" || readConnection.confidence === "unresolved"
                ? "unresolved"
                : "partial",
          kind: "lifecycle",
        });
      });
    });
  });

  return {
    summary: {
      generatedAt: rawData.generatedAt || new Date().toISOString(),
      totalApis: rawData.summary?.totalApis || 0,
      totalReads: operationCounts.READ,
      totalWrites: operationCounts.WRITE,
      totalUpdates: operationCounts.UPDATE,
      totalDeletes: operationCounts.DELETE,
      totalCollections: rawData.summary?.totalCollections || 0,
      totalFields: rawData.summary?.totalFields || 0,
      totalUnresolved: rawData.summary?.uncertainFlows || rawData.unresolved?.length || 0,
    },
    nodes,
    connections,
    flows,
    unresolved: rawData.unresolved || [],
  };
}

export function buildReadableDataMapMarkdown(exportDataMap: ExportDataMap) {
  const lines: string[] = [];
  const fieldGroups = new Map<string, { writes: ExportDataMapFlow[]; reads: ExportDataMapFlow[] }>();
  exportDataMap.flows
    .filter((flow) => flow.kind === "operation")
    .forEach((flow) => {
      const key = flow.collection || "unknown";
      const fieldKey = flow.field || "(collection-level)";
      const current = fieldGroups.get(`${key}::${fieldKey}`) || { writes: [], reads: [] };
      if (flow.operation === "READ") current.reads.push(flow);
      else current.writes.push(flow);
      fieldGroups.set(`${key}::${fieldKey}`, current);
    });

  const apiGroups = new Map<string, ExportDataMapConnection[]>();
  exportDataMap.connections.forEach((connection) => {
    if (!connection.apiRoute) return;
    const key = formatApiLabel(connection.httpMethod, connection.apiRoute) || connection.apiRoute;
    const current = apiGroups.get(key) || [];
    current.push(connection);
    apiGroups.set(key, current);
  });

  const pageGroups = new Map<string, ExportDataMapFlow[]>();
  exportDataMap.flows.forEach((flow) => {
    const pageCandidate = flow.operation === "READ" ? flow.path[flow.path.length - 1] : flow.path[0];
    if (!pageCandidate) return;
    const current = pageGroups.get(pageCandidate) || [];
    current.push(flow);
    pageGroups.set(pageCandidate, current);
  });

  lines.push("# API Data Map", "");
  lines.push("## Summary", "");
  lines.push(`- Generated At: ${exportDataMap.summary.generatedAt}`);
  lines.push(`- Total APIs: ${exportDataMap.summary.totalApis}`);
  lines.push(`- Total Reads: ${exportDataMap.summary.totalReads}`);
  lines.push(`- Total Writes: ${exportDataMap.summary.totalWrites}`);
  lines.push(`- Total Updates: ${exportDataMap.summary.totalUpdates}`);
  lines.push(`- Total Deletes: ${exportDataMap.summary.totalDeletes}`);
  lines.push(`- Total Collections: ${exportDataMap.summary.totalCollections}`);
  lines.push(`- Total Fields: ${exportDataMap.summary.totalFields}`);
  lines.push(`- Total Unresolved: ${exportDataMap.summary.totalUnresolved}`, "");

  lines.push("## Collections", "");
  const collectionNames = Array.from(new Set(exportDataMap.connections.map((connection) => connection.collection).filter(Boolean))) as string[];
  collectionNames.sort((left, right) => left.localeCompare(right, undefined, { sensitivity: "base" }));
  collectionNames.forEach((collection) => {
    lines.push(`### ${collection}`, "");
    const fieldNames = Array.from(
      new Set(
        exportDataMap.connections
          .filter((connection) => connection.collection === collection)
          .map((connection) => connection.field || "(collection-level)"),
      ),
    ).sort((left, right) => left.localeCompare(right, undefined, { sensitivity: "base" }));
    fieldNames.forEach((field) => {
      const current = fieldGroups.get(`${collection}::${field}`) || { writes: [], reads: [] };
      lines.push(`#### Field: ${field}`, "");
      lines.push("Writes:");
      if (current.writes.length === 0) {
        lines.push("None", "");
      } else {
        current.writes.forEach((flow) => lines.push(`\`${flow.description}\``));
        lines.push("");
      }
      lines.push("Reads:");
      if (current.reads.length === 0) {
        lines.push("None", "");
      } else {
        current.reads.forEach((flow) => lines.push(`\`${flow.description}\``));
        lines.push("");
      }
    });
  });

  lines.push("## APIs", "");
  Array.from(apiGroups.entries())
    .sort((left, right) => left[0].localeCompare(right[0], undefined, { sensitivity: "base" }))
    .forEach(([apiLabel, connections]) => {
      lines.push(`### ${apiLabel}`, "");
      lines.push("Called by:");
      const callers = Array.from(new Set(connections.map((connection) => connection.sourceFunction).filter(Boolean)));
      if (callers.length === 0) lines.push("Unknown");
      else callers.forEach((caller) => lines.push(`- ${caller}`));
      lines.push("");
      lines.push("Reads:");
      const reads = connections.filter((connection) => connection.operation === "READ");
      if (reads.length === 0) lines.push("None");
      else reads.forEach((connection) => lines.push(`- ${formatFieldPath(connection.documentPath, connection.field) || connection.documentPath || "Unknown path"}`));
      lines.push("");
      lines.push("Writes:");
      const writes = connections.filter((connection) => connection.operation !== "READ");
      if (writes.length === 0) lines.push("None");
      else writes.forEach((connection) => lines.push(`- ${connection.operation}: ${formatFieldPath(connection.documentPath, connection.field) || connection.documentPath || "Unknown path"}`));
      lines.push("");
    });

  lines.push("## Pages", "");
  Array.from(pageGroups.entries())
    .sort((left, right) => left[0].localeCompare(right[0], undefined, { sensitivity: "base" }))
    .forEach(([pageLabel, flows]) => {
      lines.push(`### ${pageLabel}`, "");
      lines.push("Reads:");
      const reads = flows.filter((flow) => flow.operation === "READ");
      if (reads.length === 0) lines.push("None");
      else reads.forEach((flow) => lines.push(`- \`${flow.description}\``));
      lines.push("");
      lines.push("Writes:");
      const writes = flows.filter((flow) => flow.operation !== "READ");
      if (writes.length === 0) lines.push("None");
      else writes.forEach((flow) => lines.push(`- \`${flow.description}\``));
      lines.push("");
    });

  lines.push("## Unresolved Connections", "");
  if (exportDataMap.unresolved.length === 0) {
    lines.push("None", "");
  } else {
    exportDataMap.unresolved.forEach((entry) => lines.push(`- ${JSON.stringify(entry)}`));
    lines.push("");
  }

  return lines.join("\n");
}
