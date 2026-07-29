"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/bos/button";
import { Input, Label, Select, Textarea } from "@/components/bos/input";
import { createClient } from "./actions";

export function ClientForm() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLFormElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (dialogRef.current && !dialogRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    setTimeout(() => document.addEventListener("mousedown", onClick), 0);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" />
        Add Client
      </Button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm"
            />
            <div className="fixed inset-0 z-50 flex justify-end">
              <motion.div
                ref={dialogRef}
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 28, stiffness: 300 }}
                className="mr-4 mt-4 mb-4 flex w-full max-w-lg flex-col rounded-2xl border border-[var(--bos-border)] bg-[var(--bos-card)] shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-[var(--bos-border)] px-6 py-4">
                  <h2 className="text-base font-semibold text-[var(--bos-text)]">
                    Add client
                  </h2>
                  <button
                    onClick={() => setOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--bos-text-2)] transition-colors hover:bg-[var(--bos-border)]/30 hover:text-[var(--bos-text)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form
                  ref={ref}
                  action={async (formData) => {
                    await createClient(formData);
                    setOpen(false);
                  }}
                  className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5"
                >
                  <div className="flex flex-col gap-1.5">
                    <Label>Client name</Label>
                    <Input name="name" required />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label>Company</Label>
                    <Input name="company" />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label>System / project</Label>
                    <Input name="project" required />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label>Status</Label>
                    <Select name="status" defaultValue="in_progress">
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="on_hold">On Hold</option>
                    </Select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label>Contact</Label>
                    <Input name="contact" />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label>Notes</Label>
                    <Textarea name="notes" rows={3} />
                  </div>

                  <div className="mt-auto flex items-center justify-end gap-3 border-t border-[var(--bos-border)] pt-4">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit">Save client</Button>
                  </div>
                </form>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}