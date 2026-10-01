"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  Handle,
  Position,
  BaseEdge,
  EdgeLabelRenderer,
  ConnectionMode,
  getBezierPath,
  reconnectEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type Edge,
  type EdgeProps,
  type EdgeTypes,
  type FinalConnectionState,
  type Node,
  type NodeProps,
  type NodeTypes,
  type OnConnectEnd,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Scissor } from "iconsax-react";
import {
  createPlanEdge,
  createPlanNode,
  deletePlanEdges,
  deletePlanNodes,
  movePlanNodes,
  reconnectPlanEdge,
  updatePlanEdgeColor,
  updatePlanNodeTitle,
} from "./actions";
import {
  BRANCH_PALETTE,
  TRUNK_COLOR,
  type PlanEdgeRow,
  type PlanNodeRow,
} from "./constants";

type PlanNodeData = { title: string };
type PlanEdgeData = { color: string };
type PlanFlowNode = Node<PlanNodeData, "plan">;
type PlanFlowEdge = Edge<PlanEdgeData, "plan">;

// Every side has a dot; with ConnectionMode.Loose any dot can start or end a line.
const HANDLES = [
  { id: "t", position: Position.Top },
  { id: "r", position: Position.Right },
  { id: "b", position: Position.Bottom },
  { id: "l", position: Position.Left },
] as const;

const OPPOSITE: Record<string, string> = { t: "b", r: "l", b: "t", l: "r" };

// Rough size of a fresh, empty box — used to line its facing dot up with the
// spot a line was dropped on.
const NEW_BOX_W = 140;
const NEW_BOX_H = 40;

function toFlowNode(row: PlanNodeRow): PlanFlowNode {
  return {
    id: String(row.id),
    type: "plan",
    position: { x: row.position_x, y: row.position_y },
    data: { title: row.title },
  };
}

function toFlowEdge(row: PlanEdgeRow): PlanFlowEdge {
  return {
    id: String(row.id),
    type: "plan",
    source: String(row.source_id),
    target: String(row.target_id),
    sourceHandle: row.source_handle,
    targetHandle: row.target_handle,
    data: { color: row.color },
  };
}

type FlowEdgeEnds = {
  source: string;
  target: string;
  sourceHandle: string | null;
  targetHandle: string | null;
};

let tempCounter = 0;
function tempId() {
  tempCounter += 1;
  return `new-${Date.now()}-${tempCounter}`;
}

// A line leaving a box carries on the color of the line coming into it; once
// the box forks (already has an outgoing line), the new line gets a palette
// color none of its siblings use yet.
function pickEdgeColor(edges: PlanFlowEdge[], sourceId: string) {
  const outgoing = edges.filter((e) => e.source === sourceId);
  if (outgoing.length === 0) {
    return edges.find((e) => e.target === sourceId)?.data?.color ?? TRUNK_COLOR;
  }
  const used = new Set(outgoing.map((e) => e.data?.color));
  return (
    BRANCH_PALETTE.find((c) => !used.has(c)) ??
    BRANCH_PALETTE[outgoing.length % BRANCH_PALETTE.length]
  );
}

type BoardActions = {
  editingId: string | null;
  startEditing: (id: string) => void;
  stopEditing: () => void;
  renameNode: (id: string, title: string) => void;
  recolorEdge: (id: string, color: string) => void;
  cutEdge: (id: string) => void;
};

const BoardActionsContext = createContext<BoardActions | null>(null);

function useBoardActions() {
  const ctx = useContext(BoardActionsContext);
  if (!ctx)
    throw new Error("useBoardActions must be used inside PlanFlowBoard");
  return ctx;
}

// How long typing has to pause before the text is written to the database.
const AUTOSAVE_MS = 400;

function autosize(el: HTMLTextAreaElement) {
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
}

function PlanNode({ id, data, selected }: NodeProps<PlanFlowNode>) {
  const { editingId, stopEditing, renameNode } = useBoardActions();
  const editing = editingId === id;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // A freshly created box is still hidden while React Flow measures it, so
  // keep retrying focus for a moment rather than relying on autoFocus. Anything typed
  // before the textarea can take focus is held and dropped in once it does.
  useEffect(() => {
    if (!editing) return;
    let early = "";
    const holdEarlyKeys = (e: KeyboardEvent) => {
      if (document.activeElement === textareaRef.current) return;
      if (e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey) return;
      early += e.key;
      e.preventDefault();
    };
    window.addEventListener("keydown", holdEarlyKeys, true);

    let tries = 0;
    let timer = setTimeout(function focus() {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      if (document.activeElement !== el) {
        if (++tries < 60) timer = setTimeout(focus, 16);
        return;
      }
      window.removeEventListener("keydown", holdEarlyKeys, true);
      if (early) {
        // Go through the native setter + an input event so React's onChange
        // (autosize + autosave) runs for the held text too.
        const setValue = Object.getOwnPropertyDescriptor(
          HTMLTextAreaElement.prototype,
          "value",
        )!.set!;
        setValue.call(el, el.value + early);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }
      el.setSelectionRange(el.value.length, el.value.length);
      autosize(el);
    }, 0);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", holdEarlyKeys, true);
    };
  }, [editing]);

  const flush = () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = null;
    const el = textareaRef.current;
    if (el) renameNode(id, el.value.trim());
  };

  return (
    <div
      className={`group min-w-[120px] max-w-[250px] rounded-xl border bg-[var(--bos-card)] px-3 py-2 shadow-sm transition-shadow ${
        selected || editing
          ? "border-[var(--bos-primary)] ring-2 ring-[var(--bos-primary)]/20"
          : "border-[var(--bos-border)] hover:shadow-md"
      }`}
    >
      {HANDLES.map((h) => (
        <Handle
          key={h.id}
          id={h.id}
          type="source"
          position={h.position}
          className="!h-3 !w-3 !border-2 !border-[var(--bos-card)] !bg-[var(--bos-primary)] opacity-0 transition-opacity group-hover:opacity-100"
        />
      ))}

      {editing ? (
        <textarea
          ref={textareaRef}
          rows={1}
          defaultValue={data.title}
          onChange={(e) => {
            autosize(e.currentTarget);
            if (saveTimer.current) clearTimeout(saveTimer.current);
            saveTimer.current = setTimeout(flush, AUTOSAVE_MS);
          }}
          onBlur={() => {
            flush();
            stopEditing();
          }}
          onKeyDown={(e) => {
            if ((e.key === "Enter" && !e.shiftKey) || e.key === "Escape") {
              e.preventDefault();
              e.currentTarget.blur();
            }
          }}
          placeholder="Type something"
          className="nodrag nowheel block max-h-40 w-[224px] max-w-full resize-none overflow-y-auto bg-transparent text-sm leading-5 text-[var(--bos-text)] outline-none placeholder:text-[var(--bos-text-2)]"
        />
      ) : (
        <div className="nowheel max-h-40 cursor-text overflow-y-auto whitespace-pre-wrap break-words text-sm leading-5 text-[var(--bos-text)]">
          {data.title || (
            <span className="text-[var(--bos-text-2)]">Type something</span>
          )}
        </div>
      )}
    </div>
  );
}

function PlanEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}: EdgeProps<PlanFlowEdge>) {
  const { recolorEdge, cutEdge } = useBoardActions();
  const color = data?.color ?? TRUNK_COLOR;
  const [path, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        interactionWidth={24}
        style={{ stroke: color, strokeWidth: selected ? 3.5 : 2.5 }}
      />
      {selected && (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan absolute flex items-center gap-1 rounded-full border border-[var(--bos-border)] bg-[var(--bos-card)] px-2 py-1 shadow-md"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: "all",
            }}
          >
            {[TRUNK_COLOR, ...BRANCH_PALETTE].map((swatch) => (
              <button
                key={swatch}
                type="button"
                title={swatch}
                onClick={() => recolorEdge(id, swatch)}
                className={`h-4 w-4 rounded-full transition-transform hover:scale-125 ${
                  swatch === color
                    ? "ring-2 ring-[var(--bos-text)] ring-offset-1 ring-offset-[var(--bos-card)]"
                    : ""
                }`}
                style={{ background: swatch }}
              />
            ))}
            <label
              title="Custom color"
              className="relative h-4 w-4 cursor-pointer overflow-hidden rounded-full border border-[var(--bos-border)]"
              style={{
                background:
                  "conic-gradient(red, yellow, lime, cyan, blue, magenta, red)",
              }}
            >
              <input
                type="color"
                value={color}
                onChange={(e) => recolorEdge(id, e.target.value)}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </label>
            <span className="mx-0.5 h-4 w-px bg-[var(--bos-border)]" />
            <button
              type="button"
              title="Cut line"
              onClick={() => cutEdge(id)}
              className="flex h-5 w-5 items-center justify-center rounded-full text-[var(--bos-text-2)] hover:bg-red-500/10 hover:text-red-500"
            >
              <Scissor variant="Broken" color="currentColor" size="14" />
            </button>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

const nodeTypes: NodeTypes = { plan: PlanNode };
const edgeTypes: EdgeTypes = { plan: PlanEdge };

function clientPoint(event: MouseEvent | TouchEvent) {
  return "changedTouches" in event
    ? { x: event.changedTouches[0].clientX, y: event.changedTouches[0].clientY }
    : { x: event.clientX, y: event.clientY };
}

// Top-left corner for a new box so that its dot facing `fromSide` sits on `drop`.
function newBoxPosition(drop: { x: number; y: number }, fromSide: string) {
  switch (fromSide) {
    case "l":
      return { x: drop.x - NEW_BOX_W, y: drop.y - NEW_BOX_H / 2 };
    case "t":
      return { x: drop.x - NEW_BOX_W / 2, y: drop.y - NEW_BOX_H };
    case "b":
      return { x: drop.x - NEW_BOX_W / 2, y: drop.y };
    default:
      return { x: drop.x, y: drop.y - NEW_BOX_H / 2 };
  }
}

type ContextMenuState = {
  x: number;
  y: number;
  flow: { x: number; y: number };
  target:
    | { kind: "pane" }
    | { kind: "node"; id: string }
    | { kind: "edge"; id: string };
};

type MenuItem = "new" | "edit" | "link" | "delete" | "cut";

const MENU_ITEMS: Record<
  ContextMenuState["target"]["kind"],
  { id: MenuItem; label: string; danger?: boolean }[]
> = {
  pane: [{ id: "new", label: "New box here" }],
  node: [
    { id: "edit", label: "Edit text" },
    { id: "link", label: "Add linked box" },
    { id: "delete", label: "Delete box", danger: true },
  ],
  edge: [{ id: "cut", label: "Cut line", danger: true }],
};

function Board({
  initialNodes,
  initialEdges,
}: {
  initialNodes: PlanNodeRow[];
  initialEdges: PlanEdgeRow[];
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState(
    initialNodes.map(toFlowNode),
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState(
    initialEdges.map(toFlowEdge),
  );
  const { screenToFlowPosition, getNode, deleteElements } = useReactFlow<
    PlanFlowNode,
    PlanFlowEdge
  >();
  const [saveError, setSaveError] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [menu, setMenu] = useState<ContextMenuState | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const reconnected = useRef(true);
  const edgesRef = useRef(edges);
  useLayoutEffect(() => {
    edgesRef.current = edges;
  }, [edges]);

  // Boxes and lines show up the instant they're made, under a temporary id;
  // these map that id to the database id once the insert comes back, and
  // every later save for it waits on that.
  const nodeDbIds = useRef(new Map<string, Promise<number>>());
  const edgeDbIds = useRef(new Map<string, Promise<number | null>>());
  const nodeDbId = (id: string) =>
    nodeDbIds.current.get(id) ?? Promise.resolve(Number(id));
  const edgeDbId = (id: string) =>
    edgeDbIds.current.get(id) ?? Promise.resolve(Number(id));

  const save = useCallback((promise: Promise<unknown>) => {
    promise.catch((error) => {
      console.error(error);
      setSaveError(true);
    });
  }, []);

  const linkNodes = (ends: FlowEdgeEnds) => {
    const current = edgesRef.current;
    if (ends.source === ends.target) return;
    if (
      current.some((e) => e.source === ends.source && e.target === ends.target)
    )
      return;

    const id = tempId();
    const color = pickEdgeColor(current, ends.source);
    const edge: PlanFlowEdge = { id, type: "plan", ...ends, data: { color } };
    edgesRef.current = [...current, edge];
    setEdges((es) => [...es, edge]);

    const created = Promise.all([
      nodeDbId(ends.source),
      nodeDbId(ends.target),
    ]).then(
      async ([source, target]) =>
        (
          await createPlanEdge(
            {
              source,
              target,
              sourceHandle: ends.sourceHandle,
              targetHandle: ends.targetHandle,
            },
            color,
          )
        )?.id ?? null,
    );
    edgeDbIds.current.set(id, created);
    save(created);
  };

  const addNode = (
    position: { x: number; y: number },
    from?: Omit<FlowEdgeEnds, "target">,
  ) => {
    const id = tempId();
    setNodes((ns) => [
      ...ns.map((n) => ({ ...n, selected: false })),
      { id, type: "plan", position, data: { title: "" } },
    ]);
    setEditingId(id);

    const created = createPlanNode(position.x, position.y).then((n) => n.id);
    nodeDbIds.current.set(id, created);
    save(created);
    if (from) linkNodes({ ...from, target: id });
  };

  const actions: BoardActions = {
    editingId,
    startEditing: setEditingId,
    stopEditing: () => setEditingId(null),
    renameNode: (id, title) => {
      if (getNode(id)?.data.title === title) return;
      setNodes((ns) =>
        ns.map((n) => (n.id === id ? { ...n, data: { ...n.data, title } } : n)),
      );
      save(nodeDbId(id).then((dbId) => updatePlanNodeTitle(dbId, title)));
    },
    recolorEdge: (id, color) => {
      setEdges((es) =>
        es.map((e) => (e.id === id ? { ...e, data: { color } } : e)),
      );
      save(
        edgeDbId(id).then(async (dbId) => {
          if (dbId !== null) await updatePlanEdgeColor(dbId, color);
        }),
      );
    },
    cutEdge: (id) => {
      setEdges((es) => es.filter((e) => e.id !== id));
      save(
        edgeDbId(id).then(async (dbId) => {
          if (dbId !== null) await deletePlanEdges([dbId]);
        }),
      );
    },
  };

  const onConnect = (connection: Connection) => {
    linkNodes({
      source: connection.source,
      target: connection.target,
      sourceHandle: connection.sourceHandle ?? null,
      targetHandle: connection.targetHandle ?? null,
    });
  };

  // A line dropped anywhere other than a dot: onto a box links to that box,
  // onto blank canvas creates a new box there.
  const onConnectEnd: OnConnectEnd = (event, state: FinalConnectionState) => {
    if (state.isValid || !state.fromNode) return;
    const fromId = state.fromNode.id;
    const fromSide = state.fromHandle?.id ?? "r";
    const ends = {
      source: fromId,
      sourceHandle: fromSide,
      targetHandle: OPPOSITE[fromSide],
    };

    const targetEl = (event.target as Element | null)?.closest?.(
      ".react-flow__node",
    );
    const droppedOnId = targetEl?.getAttribute("data-id");
    if (droppedOnId) {
      linkNodes({ ...ends, target: droppedOnId });
      return;
    }

    const drop = screenToFlowPosition(clientPoint(event));
    addNode(newBoxPosition(drop, fromSide), ends);
  };

  // Dragging a line's end onto another dot moves it; letting go anywhere else cuts it.
  const onReconnectStart = () => {
    reconnected.current = false;
  };

  const onReconnect = (oldEdge: PlanFlowEdge, connection: Connection) => {
    reconnected.current = true;
    if (connection.source === connection.target) return;
    setEdges((es) => {
      const clash = es.some(
        (e) =>
          e.id !== oldEdge.id &&
          e.source === connection.source &&
          e.target === connection.target,
      );
      return clash
        ? es.filter((e) => e.id !== oldEdge.id)
        : reconnectEdge(oldEdge, connection, es, { shouldReplaceId: false });
    });
    save(
      Promise.all([
        edgeDbId(oldEdge.id),
        nodeDbId(connection.source),
        nodeDbId(connection.target),
      ]).then(async ([dbId, source, target]) => {
        if (dbId === null) return;
        await reconnectPlanEdge(dbId, {
          source,
          target,
          sourceHandle: connection.sourceHandle ?? null,
          targetHandle: connection.targetHandle ?? null,
        });
      }),
    );
  };

  const onReconnectEnd = (
    _event: MouseEvent | TouchEvent,
    edge: PlanFlowEdge,
  ) => {
    if (!reconnected.current) actions.cutEdge(edge.id);
    reconnected.current = true;
  };

  const onNodeDragStop = (
    _event: unknown,
    _node: PlanFlowNode,
    dragged: PlanFlowNode[],
  ) => {
    save(
      Promise.all(
        dragged.map(async (n) => ({
          id: await nodeDbId(n.id),
          x: n.position.x,
          y: n.position.y,
        })),
      ).then(movePlanNodes),
    );
  };

  const onNodesDelete = (deleted: PlanFlowNode[]) => {
    save(Promise.all(deleted.map((n) => nodeDbId(n.id))).then(deletePlanNodes));
  };

  const onEdgesDelete = (deleted: PlanFlowEdge[]) => {
    save(
      Promise.all(deleted.map((e) => edgeDbId(e.id))).then((ids) =>
        deletePlanEdges(ids.filter((id): id is number => id !== null)),
      ),
    );
  };

  const openMenu = (
    event: React.MouseEvent | MouseEvent,
    target: ContextMenuState["target"],
  ) => {
    event.preventDefault();
    const rect = wrapperRef.current!.getBoundingClientRect();
    setMenu({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      flow: screenToFlowPosition({ x: event.clientX, y: event.clientY }),
      target,
    });
  };

  const runMenuItem = (m: ContextMenuState, item: MenuItem) => {
    setMenu(null);
    const { target } = m;
    if (item === "new") {
      addNode({ x: m.flow.x, y: m.flow.y - NEW_BOX_H / 2 });
    } else if (target.kind === "edge") {
      actions.cutEdge(target.id);
    } else if (target.kind === "node") {
      if (item === "edit") setEditingId(target.id);
      if (item === "delete")
        void deleteElements({ nodes: [{ id: target.id }] });
      if (item === "link") {
        const node = getNode(target.id);
        if (!node) return;
        const width = node.measured?.width ?? NEW_BOX_W;
        addNode(
          { x: node.position.x + width + 80, y: node.position.y },
          { source: target.id, sourceHandle: "r", targetHandle: "l" },
        );
      }
    }
  };

  const onPaneDoubleClick = (event: React.MouseEvent) => {
    if (!(event.target as Element).classList.contains("react-flow__pane"))
      return;
    const point = screenToFlowPosition({
      x: event.clientX,
      y: event.clientY,
    });
    addNode({ x: point.x - NEW_BOX_W / 2, y: point.y - NEW_BOX_H / 2 });
  };

  return (
    <BoardActionsContext.Provider value={actions}>
      <div ref={wrapperRef} className="relative h-full w-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          connectionMode={ConnectionMode.Loose}
          connectionLineStyle={{ stroke: TRUNK_COLOR, strokeWidth: 2.5 }}
          onConnect={onConnect}
          onConnectEnd={onConnectEnd}
          onReconnectStart={onReconnectStart}
          onReconnect={onReconnect}
          onReconnectEnd={onReconnectEnd}
          reconnectRadius={16}
          onNodeDragStop={onNodeDragStop}
          onNodesDelete={onNodesDelete}
          onEdgesDelete={onEdgesDelete}
          onDoubleClick={onPaneDoubleClick}
          onNodeClick={(_event, node) => {
            setMenu(null);
            setEditingId(node.id);
          }}
          onPaneClick={() => setMenu(null)}
          onMoveStart={() => setMenu(null)}
          onPaneContextMenu={(event) => openMenu(event, { kind: "pane" })}
          onNodeContextMenu={(event, node) =>
            openMenu(event, { kind: "node", id: node.id })
          }
          onEdgeContextMenu={(event, edge) =>
            openMenu(event, { kind: "edge", id: edge.id })
          }
          deleteKeyCode={["Backspace", "Delete"]}
          zoomOnDoubleClick={false}
          nodeDragThreshold={2}
          fitView
          fitViewOptions={{ maxZoom: 1 }}
          proOptions={{ hideAttribution: true }}
        >
          <Background />
          <Controls showInteractive={false} />
        </ReactFlow>
        {menu && (
          <div
            className="absolute z-20 min-w-[160px] overflow-hidden rounded-lg border border-[var(--bos-border)] bg-[var(--bos-card)] py-1 text-sm shadow-lg"
            style={{ left: menu.x, top: menu.y }}
            onContextMenu={(e) => e.preventDefault()}
          >
            {MENU_ITEMS[menu.target.kind].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => runMenuItem(menu, item.id)}
                className={`block w-full px-3 py-1.5 text-left hover:bg-[var(--bos-primary)]/10 ${
                  item.danger ? "text-red-500" : "text-[var(--bos-text)]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
        {saveError && (
          <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-red-500 px-3 py-1 text-xs font-medium text-white shadow">
            Some changes didn&apos;t save — reload the page.
          </div>
        )}
      </div>
    </BoardActionsContext.Provider>
  );
}

export function PlanFlowBoard(props: {
  initialNodes: PlanNodeRow[];
  initialEdges: PlanEdgeRow[];
}) {
  return (
    <ReactFlowProvider>
      <Board {...props} />
    </ReactFlowProvider>
  );
}
