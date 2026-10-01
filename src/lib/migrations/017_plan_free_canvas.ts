import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { prepare: false });

const TRUNK_COLOR = "#8b5cf6";
const LEVEL_GAP = 280;
const LEAF_GAP = 90;

// The plan board is now a free canvas: every line is a plan_edges row with its
// own color and the dots it attaches to. parent_id / color on plan_nodes are
// left in place (no longer read) so nothing is dropped.
export async function up() {
  await sql.begin(async (tx) => {
    await tx`
      ALTER TABLE plan_edges
        ADD COLUMN IF NOT EXISTS source_handle text,
        ADD COLUMN IF NOT EXISTS target_handle text,
        ADD COLUMN IF NOT EXISTS color text NOT NULL DEFAULT '#8b5cf6'
    `;
    await tx`
      UPDATE plan_edges SET source_handle = 'r', target_handle = 'l'
      WHERE source_handle IS NULL AND target_handle IS NULL
    `;

    // Tree links become ordinary lines, keeping the branch color they had.
    await tx`
      INSERT INTO plan_edges (source_id, target_id, source_handle, target_handle, color)
      SELECT parent_id, id, 'r', 'l', COALESCE(color, ${TRUNK_COLOR})
      FROM plan_nodes
      WHERE parent_id IS NOT NULL
      ON CONFLICT (source_id, target_id) DO NOTHING
    `;

    // Give unplaced nodes a spot to the right of their parent, stacked down.
    const rows = await tx<
      { id: number; parent_id: number | null; position_x: number | null; position_y: number | null }[]
    >`SELECT id, parent_id, position_x, position_y FROM plan_nodes ORDER BY id`;
    const placed = new Map<number, { x: number; y: number }>();
    const stacked = new Map<number, number>();
    for (const row of rows) {
      if (row.position_x !== null && row.position_y !== null) {
        placed.set(row.id, { x: row.position_x, y: row.position_y });
        continue;
      }
      const parent = row.parent_id !== null ? placed.get(row.parent_id) : undefined;
      const slot = stacked.get(row.parent_id ?? -1) ?? 0;
      stacked.set(row.parent_id ?? -1, slot + 1);
      const pos = parent
        ? { x: parent.x + LEVEL_GAP, y: parent.y + slot * LEAF_GAP }
        : { x: 0, y: slot * LEAF_GAP };
      placed.set(row.id, pos);
      await tx`UPDATE plan_nodes SET position_x = ${pos.x}, position_y = ${pos.y} WHERE id = ${row.id}`;
    }
  });
}

async function main() {
  try {
    await up();
    console.log("Migration 017 completed successfully");
  } catch (error) {
    console.error("Migration 017 failed:", error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
