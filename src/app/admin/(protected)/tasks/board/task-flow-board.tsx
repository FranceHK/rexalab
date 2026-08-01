"use client";

import { useCallback, useMemo, useRef, useState, type RefObject } from "react";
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
import { Circle, CircleCheck, Clock, FolderKanban, ListTodo, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  createBoardTask,
  updateTaskPosition,
  updateTaskTitle,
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
  project_id: number | null;
  project_code: string | null;
};

export type ProjectRef = { id: number; project_code: string | null };

type SubTask = { id: number; title: string; priority: string; status: string };

type TicketNodeData = {
  title: string;
  status: string;
  projectId: number | null;
  projectName: string | null;
  children: SubTask[];
  onCycleStatus: (id: string) => void;
  onCycleChildStatus: (childId: number) => void;
  onAddSubtask: (id: string, title: string) => void;
  onRename: (id: string, title: string) => void;
  onRenameChild: (childId: number, title: string) => void;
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
  const common = { className: "h-4 w-4 shrink-0", strokeWidth: 1.5, style: { color } };

  if (status === "done") return <CircleCheck {...common} />;
  if (status === "in_progress") return <Clock {...common} />;
  return <Circle {...common} />;
}

function InlineText({
  value,
  onCommit,
  className,
}: {
  value: string;
  onCommit: (next: string) => void;
  className?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const commit = () => {
    setEditing(false);
    const next = draft.trim();
    if (next && next !== value) onCommit(next);
    else setDraft(value);
  };

  if (editing) {
    return (
      <input
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onFocus={(e) => e.currentTarget.select()}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") {
            setDraft(value);
            setEditing(false);
          }
        }}
        className={cn(
          "min-w-0 flex-1 rounded border border-[var(--bos-primary)] bg-transparent px-1 outline-none",
          className
        )}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        setDraft(value);
        setEditing(true);
      }}
      title="Click to edit"
      className={cn("min-w-0 flex-1 truncate text-left", className)}
    >
      {value}
    </button>
  );
}

function SubtaskComposer({
  inputRef,
  onAdd,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  onAdd: (title: string) => void;
}) {
  const [title, setTitle] = useState("");

  const commit = () => {
    const next = title.trim();
    if (next) onAdd(next);
    setTitle("");
  };

  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1.5">
      <Plus className="h-3.5 w-3.5 shrink-0 text-[var(--bos-text-2)]" strokeWidth={1.5} />
      <input
        ref={inputRef}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            commit();
            inputRef.current?.focus();
          }
          if (e.key === "Escape") setTitle("");
        }}
        onBlur={commit}
        placeholder="Add sub-task…"
        className="w-full bg-transparent text-xs font-light text-[var(--bos-text)] outline-none placeholder:text-[var(--bos-text-2)]"
      />
    </div>
  );
}

const resizeControlStyle = {
  background: "transparent",
  border: "none",
  width: "6px",
};

function ticketHeight(hasProject: boolean, childCount: number) {
  const header = hasProject ? 52 : 32;
  return Math.max(header + 64, header + 32 + childCount * 24);
}

function projectName(task: Pick<BoardTask, "project_id" | "project_code">) {
  if (task.project_id === null) return null;
  return task.project_code ?? `#${task.project_id}`;
}

function TicketNode({ id, data }: NodeProps<Node<TicketNodeData>>) {
  const headerColor = STATUS_COLOR[data.status] ?? STATUS_COLOR.not_started;
  const composerRef = useRef<HTMLInputElement>(null);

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
        className="px-2.5 py-1.5"
        style={{ background: `${headerColor}1a`, borderBottom: `1px solid ${headerColor}40` }}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => data.onCycleStatus(id)}
            className="shrink-0 rounded transition-opacity hover:opacity-70"
            title="Click to change status"
          >
            <StatusIcon status={data.status} />
          </button>
          <InlineText
            value={data.title}
            onCommit={(next) => data.onRename(id, next)}
            className="text-sm font-normal text-[var(--bos-text)]"
          />
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <span className="flex items-center gap-1 text-xs font-light text-[var(--bos-text-2)]">
              <ListTodo className="h-3.5 w-3.5" strokeWidth={1.5} />
              {data.children.length}
            </span>
            <button
              type="button"
              onClick={() => composerRef.current?.focus()}
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[var(--bos-text-2)] transition-colors hover:bg-[var(--bos-primary)]/10 hover:text-[var(--bos-primary)]"
              title="Add sub-task"
            >
              <Plus className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
        {data.projectName && (
          <div className="mt-1 flex items-center gap-1 text-[11px] font-light text-[var(--bos-text-2)]">
            <FolderKanban className="h-3 w-3 shrink-0" strokeWidth={1.5} />
            <span className="truncate">{data.projectName}</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col divide-y divide-[var(--bos-border)] overflow-y-auto">
        {data.children.length === 0 && (
          <p className="px-2.5 py-2 text-xs font-light text-[var(--bos-text-2)]">
            No sub-tasks yet.
          </p>
        )}
        {data.children.map((child) => (
          <div key={child.id} className="flex items-center gap-2 px-2.5 py-1">
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${PRIORITY_DOT[child.priority] ?? "bg-zinc-400"}`}
            />
            <InlineText
              value={child.title}
              onCommit={(next) => data.onRenameChild(child.id, next)}
              className="text-xs font-light text-[var(--bos-text)]"
            />
            <button
              type="button"
              onClick={() => data.onCycleChildStatus(child.id)}
              className="shrink-0 rounded transition-opacity hover:opacity-70"
              title="Click to change status"
            >
              <StatusIcon status={child.status} />
            </button>
          </div>
        ))}
        <SubtaskComposer inputRef={composerRef} onAdd={(next) => data.onAddSubtask(id, next)} />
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
  onAddSubtask: (id: string, title: string) => void,
  onRename: (id: string, title: string) => void,
  onRenameChild: (childId: number, title: string) => void
): Node<TicketNodeData> {
  return {
    id: String(task.id),
    type: "ticket",
    position: { x: task.position_x, y: task.position_y },
    style: { width: task.width, height: ticketHeight(task.project_id !== null, children.length) },
    data: {
      title: task.title,
      status: task.status,
      projectId: task.project_id,
      projectName: projectName(task),
      children,
      onCycleStatus,
      onCycleChildStatus,
      onAddSubtask,
      onRename,
      onRenameChild,
    },
  };
}

export function TaskFlowBoard({
  initialTasks,
  projects,
}: {
  initialTasks: BoardTask[];
  projects: ProjectRef[];
}) {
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

  const handleAddSubtask = useCallback((parentId: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;

    void createBoardTask({ title: trimmed, parentTaskId: Number(parentId) }).then((newId) => {
      setNodes((current) =>
        current.map((n) => {
          if (n.id !== parentId) return n;
          const children = [
            ...n.data.children,
            { id: newId, title: trimmed, priority: "medium", status: "not_started" },
          ];
          return {
            ...n,
            style: {
              ...n.style,
              height: ticketHeight(n.data.projectId !== null, children.length),
            },
            data: { ...n.data, children },
          };
        })
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRename = useCallback((id: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    void updateTaskTitle(Number(id), trimmed);
    setNodes((current) =>
      current.map((n) => (n.id === id ? { ...n, data: { ...n.data, title: trimmed } } : n))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRenameChild = useCallback((childId: number, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    void updateTaskTitle(childId, trimmed);
    setNodes((current) =>
      current.map((n) => ({
        ...n,
        data: {
          ...n.data,
          children: n.data.children.map((c) =>
            c.id === childId ? { ...c, title: trimmed } : c
          ),
        },
      }))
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
          handleAddSubtask,
          handleRename,
          handleRenameChild
        )
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);

  const [showNewTicket, setShowNewTicket] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newProjectId, setNewProjectId] = useState("");

  const handleAddTicket = useCallback(() => {
    const title = newTitle.trim();
    if (!title) return;

    const topLevelCount = nodes.length;
    const positionX = 40 + (topLevelCount % 4) * 360;
    const positionY = 40 + Math.floor(topLevelCount / 4) * 260;
    const projectId = newProjectId ? Number(newProjectId) : null;

    void createBoardTask({ title, positionX, positionY, projectId }).then((newId) => {
      const project = projects.find((p) => p.id === projectId);
      setNodes((current) => [
        ...current,
        buildNode(
          {
            id: newId,
            title,
            priority: "medium",
            status: "not_started",
            parent_task_id: null,
            position_x: positionX,
            position_y: positionY,
            width: 280,
            project_id: projectId,
            project_code: project?.project_code ?? null,
          },
          [],
          handleCycleStatus,
          handleCycleChildStatus,
          handleAddSubtask,
          handleRename,
          handleRenameChild
        ),
      ]);
    });

    setNewTitle("");
    setNewProjectId("");
    setShowNewTicket(false);
  }, [
    newTitle,
    newProjectId,
    nodes,
    projects,
    setNodes,
    handleCycleStatus,
    handleCycleChildStatus,
    handleAddSubtask,
    handleRename,
    handleRenameChild,
  ]);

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
        <div className="flex flex-col items-start gap-2">
          <button
            type="button"
            onClick={() => setShowNewTicket((v) => !v)}
            className="flex items-center gap-1.5 rounded-xl bg-[var(--bos-primary)] px-3 py-2 text-sm font-medium text-white shadow-sm hover:opacity-90"
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            New Ticket
          </button>
          {showNewTicket && (
            <div className="w-64 rounded-xl border border-[var(--bos-border)] bg-[var(--bos-card)] p-3 shadow-lg">
              <label className="text-xs font-medium text-[var(--bos-text-2)]">Title</label>
              <input
                autoFocus
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddTicket();
                  if (e.key === "Escape") setShowNewTicket(false);
                }}
                placeholder="e.g. Build landing page"
                className="mt-1 h-9 w-full rounded-lg border border-[var(--bos-border)] bg-[var(--bos-bg)] px-2.5 text-sm text-[var(--bos-text)] outline-none placeholder:text-[var(--bos-text-2)] focus:border-[var(--bos-primary)]"
              />
              <label className="mt-2 block text-xs font-medium text-[var(--bos-text-2)]">
                Project
              </label>
              <select
                value={newProjectId}
                onChange={(e) => setNewProjectId(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--bos-border)] bg-[var(--bos-bg)] px-2.5 text-sm text-[var(--bos-text)] outline-none focus:border-[var(--bos-primary)]"
              >
                <option value="">No project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.project_code ?? `#${p.id}`}
                  </option>
                ))}
              </select>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={handleAddTicket}
                  className="flex-1 rounded-lg bg-[var(--bos-primary)] px-3 py-1.5 text-sm font-medium text-white hover:opacity-90"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewTicket(false)}
                  className="rounded-lg px-3 py-1.5 text-sm text-[var(--bos-text-2)] hover:bg-[var(--bos-border)]/30"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </Panel>
    </ReactFlow>
  );
}
