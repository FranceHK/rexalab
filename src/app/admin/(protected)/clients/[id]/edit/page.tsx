import { notFound } from "next/navigation";
import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { Card, CardHeader, CardContent } from "@/components/bos/card";
import { Button } from "@/components/bos/button";
import { Input, Label, Select, Textarea } from "@/components/bos/input";
import { updateClient } from "@/app/admin/(protected)/clients/actions";

type ClientStatus = "in_progress" | "completed" | "on_hold";

type Client = {
  id: number;
  name: string;
  company: string | null;
  project: string;
  status: ClientStatus;
  contact: string | null;
  notes: string | null;
};

export default async function EditClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await verifySession();
  const { id } = await params;

  const rows = await sql<
    Client[]
  >`SELECT * FROM clients WHERE id = ${Number(id)} LIMIT 1`;
  const client = rows[0];

  if (!client) {
    notFound();
  }

  const updateClientWithId = updateClient.bind(null, client.id);

  return (
    <Card>
      <CardHeader>
        <h1 className="text-sm font-medium text-[var(--bos-text)]">
          Edit client
        </h1>
      </CardHeader>
      <CardContent>
        <form
          action={updateClientWithId}
          className="grid gap-4 sm:grid-cols-2"
        >
          <div className="flex flex-col gap-1.5">
            <Label>Client name</Label>
            <Input name="name" required defaultValue={client.name} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Company</Label>
            <Input name="company" defaultValue={client.company ?? ""} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>System / project</Label>
            <Input name="project" required defaultValue={client.project} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Status</Label>
            <Select name="status" defaultValue={client.status}>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="on_hold">On Hold</option>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Contact</Label>
            <Input name="contact" defaultValue={client.contact ?? ""} />
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label>Notes</Label>
            <Textarea name="notes" rows={3} defaultValue={client.notes ?? ""} />
          </div>

          <Button type="submit" className="sm:col-span-2 sm:w-fit">
            Save
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
