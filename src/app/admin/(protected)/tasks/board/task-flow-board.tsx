"use client";

import { useCallback, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  Panel,
  NodeResizeControl,
  ResizeControlVariant,
  useNodesState,
  type Node,
  type NodeProps,
  type NodeTypes,
  type OnNodeDrag,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  createBoardTask,
  updateTaskPosition,
  updateTaskWidth,
  updateTaskStatus,
} from "../actions";

export type BoardTask = {
  id: number;
  title: string;
  priority: string;
  status: string;
  parent_task_id: number | null;
  position_x: number;
  position_y: number;
  width: number;
};

type SubTask = { id: number; title: string; priority: string; status: string };

type TicketNodeData = {
  title: string;
  status: string;
  children: SubTask[];
  onCycleStatus: (id: string) => void;
  onCycleChildStatus: (childId: number) => void;
  onAddSubtask: (id: string) => void;
};

const STATUS_ORDER = ["not_started", "in_progress", "done"] as const;

function nextStatus(current: string) {
  const idx = STATUS_ORDER.indexOf(current as (typeof STATUS_ORDER)[number]);
  return STATUS_ORDER[(idx + 1) % STATUS_ORDER.length] ?? "not_started";
}

// not_started = red (hasn't been picked up yet), in_progress = amber, done = green.
const STATUS_COLOR: Record<string, string> = {
  not_started: "#ef4444",
  in_progress: "#f59e0b",
  done: "#22c55e",
};

const PRIORITY_DOT: Record<string, string> = {
  low: "bg-zinc-400",
  medium: "bg-sky-400",
  high: "bg-amber-400",
  urgent: "bg-red-500",
};

function StatusIcon({ status }: { status: string }) {
  const color = STATUS_COLOR[status] ?? STATUS_COLOR.not_started;

  if (status === "done") {
    return (
      <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0" fill="none" stroke={color} strokeWidth={2}>
        <circle cx="8" cy="8" r="6.5" fill={`${color}22`} stroke={color} strokeWidth={1.2} />
        <path d="M5 8.2l2 2 4-4.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (status === "in_progress") {
    return (
      <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0" fill="none" stroke={color} strokeWidth={2}>
        <circle cx="8" cy="8" r="6.5" fill={`${color}22`} stroke={color} strokeWidth={1.2} />
        <path d="M5.3 8h5.4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0" fill="none" stroke={color} strokeWidth={1.2}>
      <circle cx="8" cy="8" r="6.5" fill={`${color}15`} />
    </svg>
  );
}

const resizeControlStyle = {
  background: "transparent",
  border: "none",
  width: "6px",
};

function TicketNode({ id, data }: NodeProps<Node<TicketNodeData>>) {
  const headerColor = STATUS_COLOR[data.status] ?? STATUS_COLOR.not_started;

  const persistResize = useCallback(
    (_event: unknown, params: { x: number; y: number; width: number; height: number }) => {
      void updateTaskWidth(Number(id), params.width);
      void updateTaskPosition(Number(id), params.x, params.y);
    },
    [id]
  );

  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[var(--bos-border)] bg-[var(--bos-card)] shadow-sm">
      <NodeResizeControl
        position="right"
        resizeDirection="horizontal"
        variant={ResizeControlVariant.Line}
        minWidth={220}
        maxWidth={640}
        style={resizeControlStyle}
        onResizeEnd={persistResize}
      />
      <NodeResizeControl
        position="left"
        resizeDirection="horizontal"
        variant={ResizeControlVariant.Line}
        minWidth={220}
        maxWidth={640}
        style={resizeControlStyle}
        onResizeEnd={persistResize}
      />

      <div
        className="flex items-center justify-between gap-2 px-3 py-2.5"
        style={{ background: `${headerColor}1a`, borderBottom: `1px solid ${headerColor}40` }}
      >
        <button
          type="button"
          onClick={() => data.onCycleStatus(id)}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
          title="Click to change status"
        >
          <StatusIcon status={data.status} />
          <span className="truncate text-sm font-semibold text-[var(--bos-text)]">
            {data.title}
          </span>
        </button>
        <button
          type="button"
          onClick={() => data.onAddSubtask(id)}
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[var(--bos-border)] text-xs text-[var(--bos-text-2)] hover:border-[var(--bos-primary)] hover:text-[var(--bos-primary)]"
          title="Add sub-task"
        >
          +
        </button>
      </div>

      <div className="flex flex-1 flex-col divide-y divide-[var(--bos-border)] overflow-y-auto">
        {data.children.length === 0 && (
          <p className="px-3 py-3 text-xs text-[var(--bos-text-2)]">No sub-tasks yet.</p>
        )}
        {data.children.map((child) => (
          <div key={child.id} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
            <span className="flex min-w-0 items-center gap-2">
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${PRIORITY_DOT[child.priority] ?? "bg-zinc-400"}`}
              />
              <span className="truncate text-[var(--bos-text)]">{child.title}</span>
            </span>
            <button
              type="button"
              onClick={() => data.onCycleChildStatus(child.id)}
              title="Click to change status"
            >
              <StatusIcon status={child.status} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

const nodeTypes: NodeTypes = { ticket: TicketNode };

function buildNode(
  task: BoardTask,
  children: SubTask[],
  onCycleStatus: (id: string) => void,
  onCycleChildStatus: (childId: number) => void,
  onAddSubtask: (id: string) => void
): Node<TicketNodeData> {
  return {
    id: String(task.id),
    type: "ticket",
    position: { x: task.position_x, y: task.position_y },
    style: { width: task.width, height: Math.max(140, 88 + children.length * 32) },
    data: {
      title: task.title,
      status: task.status,
      children,
      onCycleStatus,
      onCycleChildStatus,
      onAddSubtask,
    },
  };
}

export function TaskFlowBoard({ initialTasks }: { initialTasks: BoardTask[] }) {
  const tickets = useMemo(
    () => initialTasks.filter((t) => t.parent_task_id === null),
    [initialTasks]
  );
  const childrenByParent = useMemo(() => {
    const map: Record<string, SubTask[]> = {};
    for (const t of initialTasks) {
      if (t.parent_task_id === null) continue;
      const key = String(t.parent_task_id);
      (map[key] ??= []).push({
        id: t.id,
        title: t.title,
        priority: t.priority,
        status: t.status,
      });
    }
    return map;
  }, [initialTasks]);

  const handleCycleStatus = useCallback((id: string) => {
    setNodes((current) =>
      current.map((n) => {
        if (n.id !== id) return n;
        const status = nextStatus(n.data.status);
        void updateTaskStatus(Number(id), status);
        return { ...n, data: { ...n.data, status } };
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCycleChildStatus = useCallback((childId: number) => {
    setNodes((current) =>
      current.map((n) => {
        const child = n.data.children.find((c) => c.id === childId);
        if (!child) return n;
        const status = nextStatus(child.status);
        void updateTaskStatus(childId, status);
        return {
          ...n,
          data: {
            ...n.data,
            children: n.data.children.map((c) =>
              c.id === childId ? { ...c, status } : c
            ),
          },
        };
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddSubtask = useCallback((parentId: string) => {
    const title = window.prompt("Sub-task title");
    if (!title?.trim()) return;

    void createBoardTask({ title: title.trim(), parentTaskId: Number(parentId) }).then(
      (newId) => {
        setNodes((current) =>
          current.map((n) => {
            if (n.id !== parentId) return n;
            const children = [
              ...n.data.children,
              { id: newId, title: title.trim(), priority: "medium", status: "not_started" },
            ];
            return {
              ...n,
              style: { ...n.style, height: Math.max(140, 88 + children.length * 32) },
              data: { ...n.data, children },
            };
          })
        );
      }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initialNodes = useMemo(
    () =>
      tickets.map((t) =>
        buildNode(
          t,
          childrenByParent[String(t.id)] ?? [],
          handleCycleStatus,
          handleCycleChildStatus,
          handleAddSubtask
        )
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);

  const handleAddTicket = useCallback(() => {
    const title = window.prompt("Ticket title");
    if (!title?.trim()) return;

    const topLevelCount = nodes.length;
    const positionX = 40 + (topLevelCount % 4) * 360;
    const positionY = 40 + Math.floor(topLevelCount / 4) * 260;

    void createBoardTask({ title: title.trim(), positionX, positionY }).then((newId) => {
      setNodes((current) => [
        ...current,
        buildNode(
          {
            id: newId,
            title: title.trim(),
            priority: "medium",
            status: "not_started",
            parent_task_id: null,
            position_x: positionX,
            position_y: positionY,
            width: 280,
          },
          [],
          handleCycleStatus,
          handleCycleChildStatus,
          handleAddSubtask
        ),
      ]);
    });
  }, [nodes, setNodes, handleCycleStatus, handleCycleChildStatus, handleAddSubtask]);

  const handleNodeDragStop: OnNodeDrag = useCallback((_event, node) => {
    void updateTaskPosition(Number(node.id), node.position.x, node.position.y);
  }, []);

  return (
    <ReactFlow
      nodes={nodes}
      edges={[]}
      nodeTypes={nodeTypes}
      onNodesChange={onNodesChange}
      onNodeDragStop={handleNodeDragStop}
      fitView
      proOptions={{ hideAttribution: true }}
    >
      <Background />
      <Controls />
      <Panel position="top-left">
        <button
          type="button"
          onClick={handleAddTicket}
          className="rounded-xl bg-[var(--bos-primary)] px-3 py-2 text-sm font-medium text-white shadow-sm hover:opacity-90"
        >
          + New Ticket
        </button>
      </Panel>
    </ReactFlow>
  );
}
