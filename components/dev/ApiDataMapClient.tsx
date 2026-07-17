"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Database, Download, Eye, EyeOff, FileText, Filter, GitBranch, Move, Search, ZoomIn, ZoomOut } from "lucide-react";
import { apiDataMap } from "@/lib/dev/apiDataMap/generatedData";
import { buildExportDataMap, buildReadableDataMapMarkdown } from "@/lib/dev/apiDataMap/export";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";

type DataNode = {
  id: string;
  label: string;
  kind: string;
  module: string;
  filePath?: string;
  routePath?: string | null;
  firebasePath?: string;
  functionName?: string;
  metadata?: Record<string, unknown>;
};
type DataEdge = {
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
type DataMapDataset = {
  summary: {
    totalApis: number;
    totalReadOperations: number;
    totalWriteOperations: number;
    totalCollections: number;
    totalFields: number;
    uncertainFlows: number;
  };
  nodes: DataNode[];
  edges: DataEdge[];
};
type OperationFilter = "READ" | "WRITE" | "UPDATE" | "DELETE";
type Point = { x: number; y: number };
const dataMap = apiDataMap as unknown as DataMapDataset;

const OPERATION_FILTERS: OperationFilter[] = ["READ", "WRITE", "UPDATE", "DELETE"];
const COLUMN_ORDER = [
  "page",
  "component",
  "hook",
  "service",
  "module",
  "firebase-lib",
  "frontend-function",
  "api-route",
  "firebase-service",
  "backend-function",
  "firebase-collection",
  "db-field",
] as const;
const COLUMN_X = new Map<string, number>(COLUMN_ORDER.map((kind, index) => [kind, 40 + index * 230]));
const DEFAULT_NODE_SIZE = { width: 188, height: 62 };
const FIELD_NODE_SIZE = { width: 212, height: 54 };
const OPERATION_EDGE_KINDS = new Set(["read", "write", "update", "delete", "reads", "writes", "deletes"]);

const KIND_LABELS: Record<string, string> = {
  page: "Page / UI",
  component: "Component",
  hook: "Frontend Hook",
  service: "Frontend Service",
  module: "Module",
  "firebase-lib": "Firebase Helper",
  "frontend-function": "Frontend Function",
  "api-route": "API Route",
  "firebase-service": "Firebase Service",
  "backend-function": "Backend Function",
  "firebase-collection": "Firebase Collection / Document",
  "db-field": "Database Field",
};

const NODE_COLORS: Record<string, string> = {
  page: "border-sky-300 bg-sky-50 text-sky-900",
  component: "border-cyan-300 bg-cyan-50 text-cyan-900",
  hook: "border-indigo-300 bg-indigo-50 text-indigo-900",
  service: "border-violet-300 bg-violet-50 text-violet-900",
  module: "border-slate-300 bg-slate-50 text-slate-900",
  "firebase-lib": "border-fuchsia-300 bg-fuchsia-50 text-fuchsia-900",
  "frontend-function": "border-amber-300 bg-amber-50 text-amber-900",
  "api-route": "border-rose-300 bg-rose-50 text-rose-900",
  "firebase-service": "border-orange-300 bg-orange-50 text-orange-900",
  "backend-function": "border-orange-300 bg-orange-50 text-orange-900",
  "firebase-collection": "border-emerald-300 bg-emerald-50 text-emerald-900",
  "db-field": "border-lime-300 bg-lime-50 text-lime-900",
};

const EDGE_COLORS: Record<string, string> = {
  READ: "#2563eb",
  WRITE: "#059669",
  UPDATE: "#d97706",
  DELETE: "#dc2626",
  contains: "#94a3b8",
  calls: "#7c3aed",
  reads: "#2563eb",
  writes: "#059669",
  deletes: "#dc2626",
};

const getNodeSize = (node: DataNode) => (node.kind === "db-field" ? FIELD_NODE_SIZE : DEFAULT_NODE_SIZE);

const getNodeSearchText = (node: DataNode) =>
  [
    node.label,
    node.kind,
    node.module,
    node.filePath,
    node.routePath,
    node.firebasePath,
    node.functionName,
    JSON.stringify(node.metadata ?? {}),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

const getEdgeSearchText = (edge: DataEdge) =>
  [
    edge.kind,
    edge.dbOperation,
    edge.firebasePath,
    edge.routePath,
    edge.httpMethod,
    edge.fieldName,
    edge.sourceFile,
    edge.sourceFunction,
    edge.destinationFile,
    edge.destinationFunction,
    JSON.stringify(edge.metadata ?? {}),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

const getEdgeOperation = (edge: DataEdge): OperationFilter | null => {
  if (edge.dbOperation === "READ" || edge.dbOperation === "WRITE" || edge.dbOperation === "UPDATE" || edge.dbOperation === "DELETE") {
    return edge.dbOperation;
  }
  return null;
};

const truncateLabel = (value: string, max = 44) => (value.length > max ? `${value.slice(0, max - 1)}...` : value);

const groupNodesByModule = (nodes: DataNode[]) => {
  const grouped = new Map<string, DataNode[]>();
  nodes.forEach((node) => {
    const moduleName = node.module || "misc";
    const current = grouped.get(moduleName) || [];
    current.push(node);
    grouped.set(moduleName, current);
  });
  return Array.from(grouped.entries()).sort((left, right) => left[0].localeCompare(right[0], undefined, { sensitivity: "base" }));
};

const buildInitialLayout = (nodes: DataNode[]) => {
  const positions = new Map<string, Point>();
  const moduleAnchors: Array<{ module: string; y: number }> = [];
  let currentY = 36;

  groupNodesByModule(nodes).forEach(([moduleName, moduleNodes]) => {
    moduleAnchors.push({ module: moduleName, y: currentY });
    const byColumn = new Map<string, DataNode[]>();
    moduleNodes.forEach((node) => {
      const columnKey = COLUMN_X.has(node.kind) ? node.kind : "module";
      const current = byColumn.get(columnKey) || [];
      current.push(node);
      byColumn.set(columnKey, current);
    });

    let maxRows = 1;
    byColumn.forEach((columnNodes, columnKey) => {
      const sorted = [...columnNodes].sort((left, right) => left.label.localeCompare(right.label, undefined, { sensitivity: "base" }));
      maxRows = Math.max(maxRows, sorted.length);
      sorted.forEach((node, index) => {
        positions.set(node.id, {
          x: COLUMN_X.get(columnKey) ?? COLUMN_X.get("module") ?? 40,
          y: currentY + index * 80,
        });
      });
    });

    currentY += maxRows * 80 + 110;
  });

  return { positions, moduleAnchors, width: 40 + COLUMN_ORDER.length * 230 + 280, height: currentY + 220 };
};

const collectConnected = (selectedNodeId: string | null, edges: DataEdge[]) => {
  if (!selectedNodeId) {
    return { nodeIds: new Set<string>(), edgeIds: new Set<string>() };
  }
  const adjacency = new Map<string, Array<{ nodeId: string; edgeId: string }>>();
  edges.forEach((edge) => {
    const left = adjacency.get(edge.source) || [];
    left.push({ nodeId: edge.target, edgeId: edge.id });
    adjacency.set(edge.source, left);
    const right = adjacency.get(edge.target) || [];
    right.push({ nodeId: edge.source, edgeId: edge.id });
    adjacency.set(edge.target, right);
  });
  const queue = [selectedNodeId];
  const nodeIds = new Set<string>(queue);
  const edgeIds = new Set<string>();
  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) break;
    (adjacency.get(current) || []).forEach((entry) => {
      edgeIds.add(entry.edgeId);
      if (nodeIds.has(entry.nodeId)) return;
      nodeIds.add(entry.nodeId);
      queue.push(entry.nodeId);
    });
  }
  return { nodeIds, edgeIds };
};

const downloadTextFile = (filename: string, content: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
};

export function ApiDataMapClient() {
  const [search, setSearch] = useState("");
  const [showFields, setShowFields] = useState(true);
  const [collectionFilter, setCollectionFilter] = useState("all");
  const [selectedOperations, setSelectedOperations] = useState<Record<OperationFilter, boolean>>({
    READ: true,
    WRITE: true,
    UPDATE: true,
    DELETE: true,
  });
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(0.7);
  const [pan, setPan] = useState<Point>({ x: 24, y: 24 });
  const [positions, setPositions] = useState<Record<string, Point>>({});
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const dragStateRef = useRef<{
    kind: "pan" | "node";
    nodeId?: string;
    originX: number;
    originY: number;
    startPan: Point;
    startNode?: Point;
  } | null>(null);

  const nodesById = useMemo(() => new Map(dataMap.nodes.map((node) => [node.id, node])), []);
  const exportDataMap = useMemo(() => buildExportDataMap(apiDataMap as unknown as Parameters<typeof buildExportDataMap>[0]), []);
  const collectionOptions = useMemo(
    () =>
      dataMap.nodes
        .filter((node) => node.kind === "firebase-collection")
        .map((node) => node.firebasePath || node.label)
        .sort((left, right) => left.localeCompare(right, undefined, { sensitivity: "base" })),
    [],
  );

  const filteredGraph = useMemo(() => {
    const enabledOperations = new Set(OPERATION_FILTERS.filter((operation) => selectedOperations[operation]));
    const normalizedSearch = search.trim().toLowerCase();
    const filteredOperationEdges = dataMap.edges.filter((edge) => {
      const operation = getEdgeOperation(edge);
      if (!operation) return false;
      if (!enabledOperations.has(operation)) return false;
      if (collectionFilter !== "all" && edge.firebasePath !== collectionFilter) return false;
      if (!showFields && (nodesById.get(edge.source)?.kind === "db-field" || nodesById.get(edge.target)?.kind === "db-field")) {
        return false;
      }
      return true;
    });

    const nodeIds = new Set<string>();
    filteredOperationEdges.forEach((edge) => {
      nodeIds.add(edge.source);
      nodeIds.add(edge.target);
    });

    const supportEdges: DataEdge[] = [];
    for (let step = 0; step < 3; step += 1) {
      dataMap.edges.forEach((edge) => {
        if (edge.dbOperation || OPERATION_EDGE_KINDS.has(edge.kind)) return;
        if (!nodeIds.has(edge.source) && !nodeIds.has(edge.target)) return;
        if (supportEdges.some((existing) => existing.id === edge.id)) return;
        if (!showFields && (nodesById.get(edge.source)?.kind === "db-field" || nodesById.get(edge.target)?.kind === "db-field")) {
          return;
        }
        supportEdges.push(edge);
        nodeIds.add(edge.source);
        nodeIds.add(edge.target);
      });
    }

    let visibleEdges = [...filteredOperationEdges, ...supportEdges];
    let visibleNodeIds = new Set(nodeIds);

    if (normalizedSearch) {
      const matchingNodeIds = new Set(
        dataMap.nodes
          .filter((node) => visibleNodeIds.has(node.id))
          .filter((node) => getNodeSearchText(node).includes(normalizedSearch))
          .map((node) => node.id),
      );
      visibleEdges.forEach((edge) => {
        if (getEdgeSearchText(edge).includes(normalizedSearch)) {
          matchingNodeIds.add(edge.source);
          matchingNodeIds.add(edge.target);
        }
      });

      const expandedNodeIds = new Set(matchingNodeIds);
      visibleEdges.forEach((edge) => {
        if (matchingNodeIds.has(edge.source) || matchingNodeIds.has(edge.target)) {
          expandedNodeIds.add(edge.source);
          expandedNodeIds.add(edge.target);
        }
      });

      visibleNodeIds = expandedNodeIds;
      visibleEdges = visibleEdges.filter((edge) => visibleNodeIds.has(edge.source) || visibleNodeIds.has(edge.target));
    }

    const visibleNodes = dataMap.nodes.filter((node) => visibleNodeIds.has(node.id));
    return {
      nodes: visibleNodes,
      edges: visibleEdges.filter((edge) => visibleNodeIds.has(edge.source) && visibleNodeIds.has(edge.target)),
    };
  }, [collectionFilter, nodesById, search, selectedOperations, showFields]);

  const layoutMeta = useMemo(() => buildInitialLayout(filteredGraph.nodes), [filteredGraph.nodes]);

  useEffect(() => {
    setPositions((current) => {
      const next: Record<string, Point> = {};
      layoutMeta.positions.forEach((position, nodeId) => {
        next[nodeId] = current[nodeId] || position;
      });
      return next;
    });
  }, [layoutMeta.positions]);

  useEffect(() => {
    if (selectedNodeId && !filteredGraph.nodes.some((node) => node.id === selectedNodeId)) {
      setSelectedNodeId(null);
    }
    if (selectedEdgeId && !filteredGraph.edges.some((edge) => edge.id === selectedEdgeId)) {
      setSelectedEdgeId(null);
    }
  }, [filteredGraph.edges, filteredGraph.nodes, selectedEdgeId, selectedNodeId]);

  useEffect(() => {
    const handleMove = (event: MouseEvent) => {
      const current = dragStateRef.current;
      if (!current) return;
      if (current.kind === "pan") {
        setPan({
          x: current.startPan.x + (event.clientX - current.originX),
          y: current.startPan.y + (event.clientY - current.originY),
        });
        return;
      }
      if (!current.nodeId || !current.startNode) return;
      setPositions((prev) => ({
        ...prev,
        [current.nodeId!]: {
          x: current.startNode!.x + (event.clientX - current.originX) / zoom,
          y: current.startNode!.y + (event.clientY - current.originY) / zoom,
        },
      }));
    };

    const handleUp = () => {
      dragStateRef.current = null;
      setDraggingNodeId(null);
    };

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
    };
  }, [zoom]);

  const connected = useMemo(() => collectConnected(selectedNodeId, filteredGraph.edges), [filteredGraph.edges, selectedNodeId]);
  const selectedNode = selectedNodeId ? nodesById.get(selectedNodeId) || null : null;
  const selectedEdge = selectedEdgeId ? filteredGraph.edges.find((edge) => edge.id === selectedEdgeId) || null : null;

  const graphBounds = useMemo(() => {
    const values = filteredGraph.nodes.map((node) => positions[node.id]).filter(Boolean);
    if (values.length === 0) {
      return { width: layoutMeta.width, height: layoutMeta.height };
    }
    const maxX = Math.max(...values.map((point) => point.x)) + 320;
    const maxY = Math.max(...values.map((point) => point.y)) + 220;
    return { width: Math.max(layoutMeta.width, maxX), height: Math.max(layoutMeta.height, maxY) };
  }, [filteredGraph.nodes, layoutMeta.height, layoutMeta.width, positions]);

  const handleZoom = (direction: "in" | "out") => {
    setZoom((current) => {
      const next = direction === "in" ? current * 1.12 : current / 1.12;
      return Math.min(1.8, Math.max(0.4, Number(next.toFixed(3))));
    });
  };

  const resetView = () => {
    setZoom(0.7);
    setPan({ x: 24, y: 24 });
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  };

  const selectedNodeConnections = useMemo(() => {
    if (!selectedNode) return [];
    return filteredGraph.edges
      .filter((edge) => edge.source === selectedNode.id || edge.target === selectedNode.id)
      .slice(0, 12)
      .map((edge) => {
        const counterpart = edge.source === selectedNode.id ? nodesById.get(edge.target) : nodesById.get(edge.source);
        return { edge, counterpart };
      });
  }, [filteredGraph.edges, nodesById, selectedNode]);

  const handleExportJson = () => {
    downloadTextFile("api-data-map.json", JSON.stringify(exportDataMap, null, 2), "application/json;charset=utf-8");
  };

  const handleExportMarkdown = () => {
    downloadTextFile("api-data-map.md", buildReadableDataMapMarkdown(exportDataMap), "text/markdown;charset=utf-8");
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-[radial-gradient(circle_at_top,#f3f6fb_0%,#f8fafc_35%,#edf2f7_100%)]">
      <div className="border-b border-border bg-bg-card/85 px-4 py-3 backdrop-blur">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-[280px] flex-1">
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search page, function, API, collection, field, or path..."
              leadingIcon={<Search size={15} />}
            />
          </div>
          <label className="text-[12px] font-medium text-fg-subtle">
            Collection
            <select
              className="ml-2 h-10 rounded-xl border border-border bg-bg-card px-3 text-[13px] text-fg"
              value={collectionFilter}
              onChange={(event) => setCollectionFilter(event.target.value)}
            >
              <option value="all">All collections</option>
              {collectionOptions.map((collection) => (
                <option key={collection} value={collection}>
                  {collection}
                </option>
              ))}
            </select>
          </label>
          <Button variant="secondary" size="sm" onClick={() => setShowFields((current) => !current)}>
            {showFields ? <EyeOff size={14} /> : <Eye size={14} />}
            {showFields ? "Hide Fields" : "Show Fields"}
          </Button>
          <Button variant="secondary" size="sm" onClick={resetView}>
            <Move size={14} />
            Reset View
          </Button>
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-bg-card px-3 py-2">
            <div className="text-[12px] text-fg-subtle">
              {exportDataMap.summary.totalFields} fields · {exportDataMap.summary.totalReads + exportDataMap.summary.totalWrites + exportDataMap.summary.totalUpdates + exportDataMap.summary.totalDeletes} operations · {exportDataMap.summary.totalCollections} DB paths · {exportDataMap.summary.totalUnresolved} unresolved
            </div>
            <Button variant="secondary" size="sm" onClick={handleExportJson}>
              <Download size={14} />
              Export Data Map (.json)
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportMarkdown}>
              <FileText size={14} />
              Export Readable Map (.md)
            </Button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-full border border-border bg-bg px-3 py-1.5 text-[12px] text-fg-subtle">
            <Filter size={13} />
            Operation Filters
          </div>
          {OPERATION_FILTERS.map((operation) => (
            <label key={operation} className="inline-flex items-center gap-2 rounded-full border border-border bg-bg-card px-3 py-1.5 text-[12px] font-medium text-fg">
              <input
                type="checkbox"
                checked={selectedOperations[operation]}
                onChange={() =>
                  setSelectedOperations((current) => ({
                    ...current,
                    [operation]: !current[operation],
                  }))
                }
              />
              <span className="inline-flex h-2.5 w-2.5 rounded-full" style={{ backgroundColor: EDGE_COLORS[operation] }} />
              {operation}
            </label>
          ))}
          <div className="ml-auto flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => handleZoom("out")}>
              <ZoomOut size={14} />
              Zoom Out
            </Button>
            <div className="rounded-full border border-border bg-bg-card px-3 py-1.5 text-[12px] font-semibold text-fg">
              {Math.round(zoom * 100)}%
            </div>
            <Button variant="secondary" size="sm" onClick={() => handleZoom("in")}>
              <ZoomIn size={14} />
              Zoom In
            </Button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-[12px] text-fg-subtle">
          <div className="rounded-full border border-border bg-bg px-3 py-1.5">
            APIs: <span className="font-semibold text-fg">{dataMap.summary.totalApis}</span>
          </div>
          <div className="rounded-full border border-border bg-bg px-3 py-1.5">
            Reads: <span className="font-semibold text-fg">{dataMap.summary.totalReadOperations}</span>
          </div>
          <div className="rounded-full border border-border bg-bg px-3 py-1.5">
            Writes/Updates/Deletes: <span className="font-semibold text-fg">{dataMap.summary.totalWriteOperations}</span>
          </div>
          <div className="rounded-full border border-border bg-bg px-3 py-1.5">
            Collections: <span className="font-semibold text-fg">{dataMap.summary.totalCollections}</span>
          </div>
          <div className="rounded-full border border-border bg-bg px-3 py-1.5">
            DB Fields: <span className="font-semibold text-fg">{dataMap.summary.totalFields}</span>
          </div>
          <div className="rounded-full border border-border bg-bg px-3 py-1.5">
            Unresolved Flows: <span className="font-semibold text-fg">{dataMap.summary.uncertainFlows}</span>
          </div>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        <div className="relative min-h-0 flex-1 overflow-hidden border-r border-border bg-[linear-gradient(180deg,rgba(255,255,255,0.72),rgba(248,250,252,0.86))]">
          <div
            className="absolute inset-0 cursor-grab overflow-hidden active:cursor-grabbing"
            onMouseDown={(event) => {
              if (event.button !== 0) return;
              const target = event.target as HTMLElement;
              if (target.closest("[data-node-id]") || target.closest("[data-edge-id]")) return;
              dragStateRef.current = {
                kind: "pan",
                originX: event.clientX,
                originY: event.clientY,
                startPan: pan,
              };
            }}
            onWheel={(event) => {
              event.preventDefault();
              setZoom((current) => {
                const next = event.deltaY > 0 ? current / 1.08 : current * 1.08;
                return Math.min(1.8, Math.max(0.4, Number(next.toFixed(3))));
              });
            }}
          >
            <div
              className="absolute left-0 top-0 origin-top-left"
              style={{
                width: graphBounds.width,
                height: graphBounds.height,
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              }}
            >
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:28px_28px]" />

              {layoutMeta.moduleAnchors.map((entry) => (
                <div
                  key={entry.module}
                  className="pointer-events-none absolute left-4 z-[1] rounded-full border border-slate-300 bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600 shadow-sm"
                  style={{ top: entry.y - 28 }}
                >
                  {entry.module}
                </div>
              ))}

              <svg className="absolute inset-0 h-full w-full overflow-visible">
                {filteredGraph.edges.map((edge) => {
                  const source = positions[edge.source];
                  const target = positions[edge.target];
                  const sourceNode = nodesById.get(edge.source);
                  const targetNode = nodesById.get(edge.target);
                  if (!source || !target || !sourceNode || !targetNode) return null;
                  const sourceSize = getNodeSize(sourceNode);
                  const targetSize = getNodeSize(targetNode);
                  const startX = source.x + sourceSize.width;
                  const startY = source.y + sourceSize.height / 2;
                  const endX = target.x;
                  const endY = target.y + targetSize.height / 2;
                  const controlOffset = Math.max(40, Math.abs(endX - startX) * 0.4);
                  const pathValue = `M ${startX} ${startY} C ${startX + controlOffset} ${startY}, ${endX - controlOffset} ${endY}, ${endX} ${endY}`;
                  const operation = getEdgeOperation(edge);
                  const edgeColor = EDGE_COLORS[operation || edge.kind] || "#94a3b8";
                  const emphasized = !selectedNodeId || connected.edgeIds.has(edge.id);
                  const selected = selectedEdge?.id === edge.id;

                  return (
                    <path
                      key={edge.id}
                      data-edge-id={edge.id}
                      d={pathValue}
                      fill="none"
                      stroke={edgeColor}
                      strokeDasharray={edge.kind === "calls" ? "7 6" : edge.kind === "contains" ? "3 4" : undefined}
                      strokeWidth={selected ? 4 : 2.2}
                      strokeOpacity={selected ? 1 : emphasized ? 0.72 : 0.12}
                      className="cursor-pointer transition-opacity"
                      onClick={(event) => {
                        event.stopPropagation();
                        setSelectedEdgeId(edge.id);
                        setSelectedNodeId(null);
                      }}
                    />
                  );
                })}
              </svg>

              {filteredGraph.nodes.map((node) => {
                const point = positions[node.id];
                if (!point) return null;
                const selected = selectedNode?.id === node.id;
                const emphasized = !selectedNodeId || connected.nodeIds.has(node.id);
                const size = getNodeSize(node);
                return (
                  <button
                    key={node.id}
                    type="button"
                    data-node-id={node.id}
                    className={cn(
                      "absolute z-[2] rounded-2xl border p-3 text-left shadow-[0_14px_38px_rgba(15,23,42,0.08)] transition",
                      NODE_COLORS[node.kind] || NODE_COLORS.module,
                      selected && "ring-2 ring-slate-900/20",
                      draggingNodeId === node.id && "shadow-[0_20px_48px_rgba(15,23,42,0.18)]",
                    )}
                    style={{
                      left: point.x,
                      top: point.y,
                      width: size.width,
                      minHeight: size.height,
                      opacity: selected ? 1 : emphasized ? 1 : 0.24,
                    }}
                    onMouseDown={(event) => {
                      if (event.button !== 0) return;
                      event.stopPropagation();
                      dragStateRef.current = {
                        kind: "node",
                        nodeId: node.id,
                        originX: event.clientX,
                        originY: event.clientY,
                        startPan: pan,
                        startNode: positions[node.id],
                      };
                      setDraggingNodeId(node.id);
                    }}
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelectedNodeId((current) => (current === node.id ? null : node.id));
                      setSelectedEdgeId(null);
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] font-semibold uppercase tracking-[0.08em] opacity-70">
                          {KIND_LABELS[node.kind] || node.kind}
                        </div>
                        <div className="mt-1 break-words text-[13px] font-semibold leading-5">
                          {truncateLabel(node.label, node.kind === "db-field" ? 54 : 40)}
                        </div>
                      </div>
                      {node.kind === "firebase-collection" ? <Database size={15} className="shrink-0 opacity-70" /> : null}
                    </div>
                    <div className="mt-2 space-y-1 text-[11px] opacity-80">
                      {node.routePath ? <div>{node.routePath}</div> : null}
                      {node.functionName ? <div>{node.functionName}</div> : null}
                      {node.firebasePath ? <div className="break-all">{truncateLabel(node.firebasePath, 64)}</div> : null}
                      {!node.firebasePath && node.filePath ? <div className="break-all">{truncateLabel(node.filePath, 54)}</div> : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <aside className="flex w-[360px] shrink-0 flex-col bg-bg-card">
          <div className="border-b border-border px-4 py-4">
            <div className="flex items-center gap-2 text-[15px] font-semibold text-fg">
              <GitBranch size={16} />
              Node / Flow Details
            </div>
            <p className="mt-1 text-[12px] leading-5 text-fg-subtle">
              Click a node to isolate connected upstream and downstream flows, or click a connection to inspect the exact mapped path.
            </p>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            {selectedEdge ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-border bg-bg p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">Selected Connection</div>
                  <div className="mt-2 text-[14px] font-semibold text-fg">
                    {(nodesById.get(selectedEdge.source)?.label || selectedEdge.source)} → {(nodesById.get(selectedEdge.target)?.label || selectedEdge.target)}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                    <span className="rounded-full border border-border bg-bg-card px-2.5 py-1">{selectedEdge.kind}</span>
                    {selectedEdge.dbOperation ? <span className="rounded-full border border-border bg-bg-card px-2.5 py-1">{selectedEdge.dbOperation}</span> : null}
                    {selectedEdge.httpMethod ? <span className="rounded-full border border-border bg-bg-card px-2.5 py-1">{selectedEdge.httpMethod}</span> : null}
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-border bg-bg p-4 text-[13px]">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">Full Path</div>
                    <div className="mt-1 break-all font-medium text-fg">{selectedEdge.firebasePath || "No Firebase path captured for this support edge."}</div>
                  </div>
                  {selectedEdge.fieldName ? (
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">Field</div>
                      <div className="mt-1 break-all font-medium text-fg">{selectedEdge.fieldName}</div>
                    </div>
                  ) : null}
                  {selectedEdge.routePath ? (
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">API Route</div>
                      <div className="mt-1 break-all font-medium text-fg">{selectedEdge.routePath}</div>
                    </div>
                  ) : null}
                  {selectedEdge.sourceFunction ? (
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">Source Function</div>
                      <div className="mt-1 break-all font-medium text-fg">{selectedEdge.sourceFunction}</div>
                    </div>
                  ) : null}
                  {selectedEdge.destinationFunction ? (
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">Destination Function</div>
                      <div className="mt-1 break-all font-medium text-fg">{selectedEdge.destinationFunction}</div>
                    </div>
                  ) : null}
                  {selectedEdge.sourceFile ? (
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">Source File</div>
                      <div className="mt-1 break-all font-medium text-fg">{selectedEdge.sourceFile}</div>
                    </div>
                  ) : null}
                  {selectedEdge.destinationFile ? (
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">Destination File</div>
                      <div className="mt-1 break-all font-medium text-fg">{selectedEdge.destinationFile}</div>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : selectedNode ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-border bg-bg p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                    {KIND_LABELS[selectedNode.kind] || selectedNode.kind}
                  </div>
                  <div className="mt-2 text-[15px] font-semibold text-fg">{selectedNode.label}</div>
                  <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                    <span className="rounded-full border border-border bg-bg-card px-2.5 py-1">{selectedNode.module}</span>
                    <span className="rounded-full border border-border bg-bg-card px-2.5 py-1">
                      {filteredGraph.edges.filter((edge) => edge.source === selectedNode.id || edge.target === selectedNode.id).length} direct connections
                    </span>
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-border bg-bg p-4 text-[13px]">
                  {selectedNode.filePath ? (
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">Source File</div>
                      <div className="mt-1 break-all font-medium text-fg">{selectedNode.filePath}</div>
                    </div>
                  ) : null}
                  {selectedNode.functionName ? (
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">Function</div>
                      <div className="mt-1 break-all font-medium text-fg">{selectedNode.functionName}</div>
                    </div>
                  ) : null}
                  {selectedNode.routePath ? (
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">Route / Page</div>
                      <div className="mt-1 break-all font-medium text-fg">{selectedNode.routePath}</div>
                    </div>
                  ) : null}
                  {selectedNode.firebasePath ? (
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">Firebase Path</div>
                      <div className="mt-1 break-all font-medium text-fg">{selectedNode.firebasePath}</div>
                    </div>
                  ) : null}
                </div>

                <div className="rounded-2xl border border-border bg-bg p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">Connected Flows</div>
                  <div className="mt-3 space-y-2">
                    {selectedNodeConnections.length === 0 ? (
                      <div className="text-[13px] text-fg-subtle">No direct connections in the current filter set.</div>
                    ) : (
                      selectedNodeConnections.map(({ edge, counterpart }) => (
                        <button
                          key={edge.id}
                          type="button"
                          className="block w-full rounded-xl border border-border bg-bg-card px-3 py-2 text-left transition-colors hover:bg-bg-subtle"
                          onClick={() => {
                            setSelectedEdgeId(edge.id);
                            setSelectedNodeId(null);
                          }}
                        >
                          <div className="min-w-0">
                            <div className="truncate text-[12px] font-semibold text-fg">
                              {counterpart?.label || (edge.source === selectedNode.id ? edge.target : edge.source)}
                            </div>
                            <div className="mt-0.5 text-[11px] text-fg-subtle">
                              {edge.dbOperation || edge.kind}
                              {edge.firebasePath ? ` • ${truncateLabel(edge.firebasePath, 48)}` : ""}
                            </div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-2xl border border-border bg-bg p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">Developer Audit</div>
                  <div className="mt-2 text-[15px] font-semibold text-fg">Interactive repository data-flow map</div>
                  <p className="mt-2 text-[13px] leading-6 text-fg-subtle">
                    This graph is generated from the actual source tree. File imports, function boundaries, API routes, Firebase operations, collection paths, and mapped fields are all pulled from the code audit dataset that powers this page.
                  </p>
                </div>

                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-[13px] text-amber-900">
                  <div className="font-semibold">Trace gaps</div>
                  <p className="mt-2 leading-6">
                    {dataMap.summary.uncertainFlows} flows could not be fully resolved to a confident Firebase path or field list. Those remain visible in the generated dataset and are not hidden by this UI.
                  </p>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
