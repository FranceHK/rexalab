"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/bos/button";
import { Input, Label, Select } from "@/components/bos/input";
import { createTask } from "./actions";
import { DeveloperPicker, type DevOption } from "./developer-picker";

type ProjectOption = { id: number; project_code: string | null };

export function AddTaskForm({
  projects,
  developers,
}: {
  projects: ProjectOption[];
  developers: DevOption[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button type="button" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" />
        Add task
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onMouseDown={() => setOpen(false)}
        >
          <div
            className="mr-4 w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--bos-border)] bg-[var(--bos-card)] shadow-2xl"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[var(--bos-border)] px-6 py-4">
              <div>
                <h3 className="text-base font-semibold text-[var(--bos-text)]">
                  Add task
                </h3>
                <p className="mt-0.5 text-xs text-[var(--bos-text-2)]">
                  Assign a task, set its priority, deadline and developer.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-[var(--bos-text-2)] transition-colors hover:bg-[var(--bos-border)]/30 hover:text-[var(--bos-text)]"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form action={createTask} className="flex flex-col gap-5 px-6 py-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <Label>Title</Label>
                  <Input
                    name="title"
                    required
                    placeholder="e.g. Follow up with client"
                    autoFocus
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label>Project</Label>
                  <Select name="project_id" defaultValue="">
                    <option value="">No project</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.project_code ?? `#${p.id}`}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label>Due date</Label>
                  <Input type="date" name="due_date" />
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <Label>Developer</Label>
                  <DeveloperPicker developers={developers} />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[var(--bos-border)] pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Add task</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
