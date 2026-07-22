import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { Card, CardHeader, CardContent } from "@/components/bos/card";
import { Button } from "@/components/bos/button";
import { Input, Label, Select, Textarea } from "@/components/bos/input";
import { createClient } from "./actions";
import { ClientsTable, type ClientRow } from "./clients-table";

export default async function ClientsPage() {
  await verifySession();
  const clients = await sql<
    ClientRow[]
  >`SELECT * FROM clients ORDER BY created_at DESC`;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--bos-text)]">
          Clients
        </h1>
        <p className="mt-1 text-sm text-[var(--bos-text-2)]">
          Clients FutureStack builds systems for.
        </p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-medium text-[var(--bos-text)]">
            Add client
          </h2>
        </CardHeader>
        <CardContent>
          <form action={createClient} className="grid gap-4 sm:grid-cols-2">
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

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label>Notes</Label>
              <Textarea name="notes" rows={3} />
            </div>

            <Button type="submit" className="sm:col-span-2 sm:w-fit">
              Add client
            </Button>
          </form>
        </CardContent>
      </Card>

      <ClientsTable clients={clients} />
    </div>
  );
}
