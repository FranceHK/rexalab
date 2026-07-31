"use client";

import { useCallback, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  Panel,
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
};

type TaskNodeData = {
  title: string;
  priority: string;
  status: string;
  isTicket: boolean;
  onCycleStatus: (id: string) => void;
  onAddSubtask: (id: string) => void;
};

const STATUS_ORDER = ["not_started", "in_progress", "done"] as const;

const STATUS_STYLE: Record<string, { bg: string; border: string; dot: string }> = {
  not_started: { bg: "bg-zinc-500/10", border: "border-zinc-400/40", dot: "bg-zinc-400" },
  in_progress: { bg: "bg-amber-500/10", border: "border-amber-400/50", dot: "bg-amber-400" },
  done: { bg: "bg-emerald-500/10", border: "border-emerald-400/50", dot: "bg-emerald-400" },
};

const PRIORITY_DOT: Record<string, string> = {
  low: "bg-zinc-400",
  medium: "bg-sky-400",
  high: "bg-amber-400",
  urgent: "bg-red-500",
};

function nextStatus(current: string) {
  const idx = STATUS_ORDER.indexOf(current as (typeof STATUS_ORDER)[number]);
  return STATUS_ORDER[(idx + 1) % STATUS_ORDER.length] ?? "not_started";
}

function TaskNode({ id, data }: NodeProps<Node<TaskNodeData>>) {
  const style = STATUS_STYLE[data.status] ?? STATUS_STYLE.not_started;

  return (
    <div
      className={`flex flex-col gap-1.5 rounded-xl border ${style.border} ${style.bg} p-3 shadow-sm backdrop-blur-sm ${
        data.isTicket ? "min-h-[180px] min-w-[260px]" : "w-[200px]"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={
            data.isTicket
              ? "text-sm font-semibold text-[var(--bos-text)]"
              : "text-xs font-medium text-[var(--bos-text)]"
          }
        >
          {data.title}
        </span>
        {data.isTicket && (
          <button
            type="button"
            onClick={() => data.onAddSubtask(id)}
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[var(--bos-border)] text-xs text-[var(--bos-text-2)] hover:border-[var(--bos-primary)] hover:text-[var(--bos-primary)]"
            title="Add sub-task"
          >
            +
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={() => data.onCycleStatus(id)}
        className="flex items-center gap-1.5 self-start rounded-full bg-black/5 px-2 py-0.5 text-[10px] text-[var(--bos-text-2)] hover:bg-black/10"
        title="Click to change status"
      >
        <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
        {data.status.replace("_", " ")}
      </button>
      <span className="flex items-center gap-1.5 text-[10px] text-[var(--bos-text-2)]">
        <span className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOT[data.priority] ?? "bg-zinc-400"}`} />
        {data.priority}
      </span>
    </div>
  );
}

const nodeTypes: NodeTypes = { task: TaskNode };

function taskToNode(
  task: BoardTask,
  onCycleStatus: (id: string) => void,
  onAddSubtask: (id: string) => void
): Node<TaskNodeData> {
  const isTicket = task.parent_task_id === null;
  return {
    id: String(task.id),
    type: "task",
    position: { x: task.position_x, y: task.position_y },
    parentId: task.parent_task_id ? String(task.parent_task_id) : undefined,
    extent: task.parent_task_id ? "parent" : undefined,
    style: isTicket ? { width: 320, height: 220 } : undefined,
    data: {
      title: task.title,
      priority: task.priority,
      status: task.status,
      isTicket,
      onCycleStatus,
      onAddSubtask,
    },
  };
}

export function TaskFlowBoard({ initialTasks }: { initialTasks: BoardTask[] }) {
  const [childCounts, setChildCounts] = useState<Record<string, number>>(() => {
    const counts: Record<string, number> = {};
    for (const t of initialTasks) {
      if (t.parent_task_id) {
        const key = String(t.parent_task_id);
        counts[key] = (counts[key] ?? 0) + 1;
      }
    }
    return counts;
  });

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

  const handleAddSubtask = useCallback((parentId: string) => {
    const title = window.prompt("Sub-task title");
    if (!title?.trim()) return;

    setChildCounts((counts) => {
      const count = counts[parentId] ?? 0;
      const positionY = 56 + count * 48;

      void createBoardTask({
        title: title.trim(),
        parentTaskId: Number(parentId),
        positionX: 20,
        positionY,
      }).then((newId) => {
        setNodes((current) => [
          ...current,
          taskToNode(
            {
              id: newId,
              title: title.trim(),
              priority: "medium",
              status: "not_started",
              parent_task_id: Number(parentId),
              position_x: 20,
              position_y: positionY,
            },
            handleCycleStatus,
            handleAddSubtask
          ),
        ]);
      });

      return { ...counts, [parentId]: count + 1 };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initialNodes = useMemo(
    () => initialTasks.map((t) => taskToNode(t, handleCycleStatus, handleAddSubtask)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);

  const handleAddTicket = useCallback(() => {
    const title = window.prompt("Ticket title");
    if (!title?.trim()) return;

    const positionX = 40 + ((nodes.filter((n) => !n.parentId).length) % 4) * 360;
    const positionY = 40 + Math.floor(nodes.filter((n) => !n.parentId).length / 4) * 260;

    void createBoardTask({ title: title.trim(), positionX, positionY }).then((newId) => {
      setNodes((current) => [
        ...current,
        taskToNode(
          {
            id: newId,
            title: title.trim(),
            priority: "medium",
            status: "not_started",
            parent_task_id: null,
            position_x: positionX,
            position_y: positionY,
          },
          handleCycleStatus,
          handleAddSubtask
        ),
      ]);
    });
  }, [nodes, setNodes, handleCycleStatus, handleAddSubtask]);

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
