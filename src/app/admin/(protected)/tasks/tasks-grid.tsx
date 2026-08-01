"use client";

import { useCallback, useState } from "react";
import { Circle, CircleCheck, FolderKanban, Plus, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { createProjectTask, toggleTaskDone, assignTaskToDeveloper } from "./actions";
import type { DevOption } from "./developer-picker";

export type TaskItem = {
  id: number;
  title: string;
  status: string;
  priority: string;
  parent_task_id: number | null;
  developer_id: number | null;
  developer_name: string | null;
};

export type ProjectTasks = {
  key: string;
  projectId: number | null;
  name: string;
  subtitle: string | null;
  tasks: TaskItem[];
};

function TaskToggle({ done, onToggle }: { done: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={done ? "Mark as not done" : "Mark as done"}
      className="shrink-0 rounded transition-opacity hover:opacity-70"
    >
      {done ? (
        <CircleCheck className="h-4 w-4 shrink-0" strokeWidth={1.5} style={{ color: "#22c55e" }} />
      ) : (
        <Circle className="h-4 w-4 shrink-0" strokeWidth={1.5} style={{ color: "#a1a1aa" }} />
      )}
    </button>
  );
}

function TaskComposer({ onAdd }: { onAdd: (title: string) => void }) {
  const [title, setTitle] = useState("");

  const commit = () => {
    const next = title.trim();
    if (next) onAdd(next);
    setTitle("");
  };

  return (
    <div className="flex items-center gap-1.5 px-3 py-1.5">
      <Plus className="h-3.5 w-3.5 shrink-0 text-[var(--bos-text-2)]" strokeWidth={1.5} />
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") setTitle("");
        }}
        onBlur={() => {
          if (title.trim()) commit();
        }}
        placeholder="Add task…"
        className="w-full bg-transparent text-xs font-light text-[var(--bos-text)] outline-none placeholder:text-[var(--bos-text-2)]"
      />
    </div>
  );
}

function DeveloperSelect({
  task,
  developers,
  onChange,
}: {
  task: TaskItem;
  developers: DevOption[];
  onChange: (task: TaskItem, developerId: number | null) => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <User className="h-3 w-3 text-[var(--bos-text-2)]" strokeWidth={1.5} />
      <select
        defaultValue={task.developer_id ? String(task.developer_id) : ""}
        onChange={(e) =>
          onChange(task, e.target.value ? Number(e.target.value) : null)
        }
        title="Assign to developer"
        className="max-w-[9rem] cursor-pointer truncate rounded-md border border-transparent bg-transparent px-1 py-0.5 text-[11px] font-medium text-[var(--bos-text-2)] outline-none transition-colors hover:border-[var(--bos-border)] focus:border-[var(--bos-primary)]"
      >
        <option value="">Admin only</option>
        {developers.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export function TasksGrid({
  initialGroups,
  developers,
}: {
  initialGroups: ProjectTasks[];
  developers: DevOption[];
}) {
  const [groups, setGroups] = useState(initialGroups);

  const handleToggle = useCallback((taskId: number, projectKey: string) => {
    void toggleTaskDone(taskId);
    setGroups((current) =>
      current.map((g) =>
        g.key !== projectKey
          ? g
          : {
              ...g,
              tasks: g.tasks.map((t) =>
                t.id === taskId
                  ? { ...t, status: t.status === "done" ? "todo" : "done" }
                  : t
              ),
            }
      )
    );
  }, []);

  const handleAssign = useCallback(
    (task: TaskItem, developerId: number | null) => {
      const dev = developers.find((d) => d.id === developerId);
      void assignTaskToDeveloper(task.id, developerId);
      setGroups((current) =>
        current.map((g) => ({
          ...g,
          tasks: g.tasks.map((t) =>
            t.id === task.id
              ? {
                  ...t,
                  developer_id: developerId,
                  developer_name: dev ? dev.name : null,
                }
              : t
          ),
        }))
      );
    },
    [developers]
  );

  const handleAdd = useCallback(
    (projectId: number | null, projectKey: string, title: string) => {
      void createProjectTask({ title, projectId }).then((newId) => {
        if (newId === null) return;
        setGroups((current) =>
          current.map((g) =>
            g.key !== projectKey
              ? g
              : {
                  ...g,
                  tasks: [
                    ...g.tasks,
                    {
                      id: newId,
                      title,
                      status: "not_started",
                      priority: "medium",
                      parent_task_id: null,
                      developer_id: null,
                      developer_name: null,
                    },
                  ],
                }
          )
        );
      });
    },
    []
  );

  return (
    <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {groups.map((group) => {
        const topLevel = group.tasks.filter((t) => t.parent_task_id === null);
        const childrenByParent = group.tasks.reduce<Record<number, TaskItem[]>>(
          (map, t) => {
            if (t.parent_task_id === null) return map;
            (map[t.parent_task_id] ??= []).push(t);
            return map;
          },
          {}
        );

        return (
          <div
            key={group.key}
            className="flex flex-col overflow-hidden rounded-xl border border-[var(--bos-border)] bg-[var(--bos-card)] shadow-sm"
          >
            <div className="border-b border-[var(--bos-border)] px-3 py-2.5">
              <div className="flex items-center gap-2">
                <FolderKanban
                  className="h-4 w-4 shrink-0 text-[var(--bos-primary)]"
                  strokeWidth={1.5}
                />
                <h3 className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--bos-text)]">
                  {group.name}
                </h3>
                <span className="rounded-full bg-[var(--bos-primary)]/10 px-2 py-0.5 text-xs text-[var(--bos-primary)]">
                  {topLevel.length}
                </span>
              </div>
              {group.subtitle && (
                <p className="mt-0.5 truncate text-xs font-light text-[var(--bos-text-2)]">
                  {group.subtitle}
                </p>
              )}
            </div>

            <div className="flex flex-1 flex-col divide-y divide-[var(--bos-border)]">
              {topLevel.length === 0 && (
                <p className="px-3 py-2 text-xs font-light text-[var(--bos-text-2)]">
                  No tasks yet.
                </p>
              )}
              {topLevel.map((task) => {
                const done = task.status === "done";
                const children = childrenByParent[task.id] ?? [];
                return (
                  <div key={task.id}>
                    <div className="flex items-center gap-2 px-3 py-1.5">
                      <TaskToggle
                        done={done}
                        onToggle={() => handleToggle(task.id, group.key)}
                      />
                      <span
                        className={cn(
                          "min-w-0 flex-1 truncate text-xs font-light text-[var(--bos-text)]",
                          done && "text-[var(--bos-text-2)] line-through"
                        )}
                      >
                        {task.title}
                      </span>
                      <DeveloperSelect
                        task={task}
                        developers={developers}
                        onChange={handleAssign}
                      />
                    </div>
                    {children.map((child) => {
                      const childDone = child.status === "done";
                      return (
                        <div
                          key={child.id}
                          className="flex items-center gap-2 py-1 pl-8 pr-3"
                        >
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-400" />
                          <button
                            type="button"
                            onClick={() => handleToggle(child.id, group.key)}
                            title="Mark as done"
                            className="min-w-0 flex-1 truncate text-left text-xs font-light text-[var(--bos-text-2)]"
                          >
                            <span
                              className={cn(
                                "min-w-0 flex-1 truncate",
                                childDone && "line-through opacity-60"
                              )}
                            >
                              {child.title}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[var(--bos-border)]">
              <TaskComposer
                onAdd={(title) => handleAdd(group.projectId, group.key, title)}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
