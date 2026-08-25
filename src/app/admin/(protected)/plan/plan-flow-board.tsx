"use client";

import { useCallback, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
  BaseEdge,
  getBezierPath,
  type Node,
  type Edge,
  type NodeProps,
  type NodeTypes,
  type EdgeProps,
  type EdgeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Add, Trash } from "iconsax-react";
import { addPlanChild, deletePlanNode, updatePlanNodeTitle } from "./actions";
import { TRUNK_COLOR } from "./constants";

export type PlanNodeRow = {
  id: number;
  parent_id: number | null;
  title: string;
  color: string | null;
};

type TreeNode = PlanNodeRow & { children: TreeNode[] };

function buildTree(rows: PlanNodeRow[]): TreeNode | null {
  const byId = new Map<number, TreeNode>();
  for (const row of rows) byId.set(row.id, { ...row, children: [] });

  let root: TreeNode | null = null;
  for (const row of rows) {
    const node = byId.get(row.id)!;
    if (row.parent_id === null) root = node;
    else byId.get(row.parent_id)?.children.push(node);
  }
  return root;
}

const LEVEL_GAP = 220;
const LEAF_GAP = 56;

function layoutTree(root: TreeNode) {
  const positions = new Map<number, { x: number; y: number }>();
  let cursorY = 0;

  function place(node: TreeNode, depth: number): number {
    const x = depth * LEVEL_GAP;
    if (node.children.length === 0) {
      const y = cursorY;
      cursorY += LEAF_GAP;
      positions.set(node.id, { x, y });
      return y;
    }
    const childYs = node.children.map((child) => place(child, depth + 1));
    const y = (childYs[0] + childYs[childYs.length - 1]) / 2;
    positions.set(node.id, { x, y });
    return y;
  }

  place(root, 0);
  return positions;
}

type MindmapNodeData = {
  title: string;
  color: string | null;
  isRoot: boolean;
  onRename: (id: string, title: string) => void;
  onAddChild: (id: string) => void;
  onDelete: (id: string) => void;
};

type MindmapEdgeData = { color: string };

function dotStyle(color: string) {
  return { width: 8, height: 8, background: color, border: "none" };
}

function MindmapNode({ id, data }: NodeProps<Node<MindmapNodeData>>) {
  const [editing, setEditing] = useState(data.title === "");
  const [draft, setDraft] = useState(data.title);
  const dotColor = data.color ?? TRUNK_COLOR;

  const commit = () => {
    setEditing(false);
    const next = draft.trim();
    if (next !== data.title) data.onRename(id, next);
  };

  return (
    <div className="group flex items-center gap-1.5">
      {!data.isRoot && (
        <Handle type="target" position={Position.Left} style={dotStyle(dotColor)} />
      )}

      {data.isRoot ? (
        <div
          className="flex h-14 w-24 shrink-0 items-center justify-center rounded-full border-2 bg-[var(--bos-card)] px-2 text-center"
          style={{ borderColor: TRUNK_COLOR }}
        >
          {editing ? (
            <input
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onFocus={(e) => e.currentTarget.select()}
              onBlur={commit}
              onKeyDown={(e) => {
                if (e.key === "Enter") commit();
                if (e.key === "Escape") {
                  setDraft(data.title);
                  setEditing(false);
                }
              }}
              className="nodrag w-full bg-transparent text-center text-sm font-medium text-[var(--bos-text)] outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => {
                setDraft(data.title);
                setEditing(true);
              }}
              className="nodrag truncate text-sm font-medium text-[var(--bos-text)]"
            >
              {data.title || "Start"}
            </button>
          )}
        </div>
      ) : editing ? (
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onFocus={(e) => e.currentTarget.select()}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") {
              setDraft(data.title);
              setEditing(false);
            }
          }}
          placeholder="Type something"
          className="nodrag min-w-[100px] border-b border-dashed border-[var(--bos-primary)] bg-transparent text-sm text-[var(--bos-text)] outline-none placeholder:text-[var(--bos-text-2)]"
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            setDraft(data.title);
            setEditing(true);
          }}
          className="nodrag whitespace-nowrap text-sm text-[var(--bos-text)] hover:opacity-70"
        >
          {data.title || <span className="text-[var(--bos-text-2)]">Type something</span>}
        </button>
      )}

      <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          onClick={() => data.onAddChild(id)}
          title="Add branch"
          className="nodrag flex h-5 w-5 items-center justify-center rounded-full text-[var(--bos-text-2)] hover:bg-[var(--bos-primary)]/10 hover:text-[var(--bos-primary)]"
        >
          <Add variant="Broken" color="currentColor" size="14" />
        </button>
        {!data.isRoot && (
          <button
            type="button"
            onClick={() => data.onDelete(id)}
            title="Delete"
            className="nodrag flex h-5 w-5 items-center justify-center rounded-full text-[var(--bos-text-2)] hover:bg-red-500/10 hover:text-red-500"
          >
            <Trash variant="Broken" color="currentColor" size="13" />
          </button>
        )}
      </div>

      <Handle type="source" position={Position.Right} style={dotStyle(dotColor)} />
    </div>
  );
}

function BranchEdge({ id, sourceX, sourceY, targetX, targetY, data }: EdgeProps<Edge<MindmapEdgeData>>) {
  const [path] = getBezierPath({ sourceX, sourceY, targetX, targetY, curvature: 0.35 });
  return <BaseEdge id={id} path={path} style={{ stroke: data?.color ?? TRUNK_COLOR, strokeWidth: 2.5 }} />;
}

const nodeTypes: NodeTypes = { mindmap: MindmapNode };
const edgeTypes: EdgeTypes = { branch: BranchEdge };

function flattenNodes(
  root: TreeNode,
  positions: Map<number, { x: number; y: number }>,
  handlers: Pick<MindmapNodeData, "onRename" | "onAddChild" | "onDelete">
): Node<MindmapNodeData>[] {
  const out: Node<MindmapNodeData>[] = [];
  function walk(node: TreeNode) {
    out.push({
      id: String(node.id),
      type: "mindmap",
      position: positions.get(node.id) ?? { x: 0, y: 0 },
      draggable: false,
      connectable: false,
      data: {
        title: node.title,
        color: node.color,
        isRoot: node.parent_id === null,
        ...handlers,
      },
    });
    node.children.forEach(walk);
  }
  walk(root);
  return out;
}

function flattenEdges(root: TreeNode): Edge<MindmapEdgeData>[] {
  const out: Edge<MindmapEdgeData>[] = [];
  function walk(node: TreeNode) {
    for (const child of node.children) {
      out.push({
        id: `${node.id}-${child.id}`,
        source: String(node.id),
        target: String(child.id),
        type: "branch",
        data: { color: child.color ?? TRUNK_COLOR },
      });
      walk(child);
    }
  }
  walk(root);
  return out;
}

function collectDescendants(rows: PlanNodeRow[], id: number) {
  const toRemove = new Set([id]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const row of rows) {
      if (row.parent_id !== null && toRemove.has(row.parent_id) && !toRemove.has(row.id)) {
        toRemove.add(row.id);
        changed = true;
      }
    }
  }
  return toRemove;
}

export function PlanFlowBoard({ initialNodes }: { initialNodes: PlanNodeRow[] }) {
  const [rows, setRows] = useState(initialNodes);

  const handleRename = useCallback((id: string, title: string) => {
    void updatePlanNodeTitle(Number(id), title);
    setRows((current) =>
      current.map((r) => (r.id === Number(id) ? { ...r, title } : r))
    );
  }, []);

  const handleAddChild = useCallback((parentId: string) => {
    const parentIdNum = Number(parentId);
    void addPlanChild(parentIdNum).then(({ id, color }) => {
      setRows((current) => [
        ...current.map((r) =>
          r.parent_id === parentIdNum && r.color === null ? { ...r, color } : r
        ),
        { id, parent_id: parentIdNum, title: "", color },
      ]);
    });
  }, []);

  const handleDelete = useCallback((id: string) => {
    const idNum = Number(id);
    void deletePlanNode(idNum);
    setRows((current) => {
      const toRemove = collectDescendants(current, idNum);
      return current.filter((r) => !toRemove.has(r.id));
    });
  }, []);

  const { nodes, edges } = useMemo(() => {
    const root = buildTree(rows);
    if (!root) return { nodes: [], edges: [] };
    const positions = layoutTree(root);
    return {
      nodes: flattenNodes(root, positions, {
        onRename: handleRename,
        onAddChild: handleAddChild,
        onDelete: handleDelete,
      }),
      edges: flattenEdges(root),
    };
  }, [rows, handleRename, handleAddChild, handleDelete]);

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      nodesDraggable={false}
      nodesConnectable={false}
      elementsSelectable={false}
      fitView
      proOptions={{ hideAttribution: true }}
    >
      <Background />
      <Controls showInteractive={false} />
    </ReactFlow>
  );
}
