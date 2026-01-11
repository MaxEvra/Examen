import { query } from "./database.js";

export async function getAllPublishers() {
  const { rows } = await query("SELECT * FROM publisher ORDER BY name");
  return rows;
};

export async function readPublisher({ id }) {
  const { rows } = await query("SELECT * FROM publisher WHERE id = $1", [id]);
  return rows[0];
};

export async function createPublisher({ name, description = null }) {
  const { rows } = await query(
    `INSERT INTO publisher (name, description)
     VALUES ($1, $2)
     RETURNING *`,
    [name, description]
  );
  return rows[0];
};

export async function updatePublisher({ id, name, description }) {
  const fields = [];
  const values = [];
  let i = 1;
  if (name !== undefined) { fields.push(`name = $${i++}`); values.push(name); }
  if (description !== undefined) { fields.push(`description = $${i++}`); values.push(description); }
  if (fields.length === 0) return;
  const sql = `UPDATE publisher SET ${fields.join(", ")}, updated_at = NOW() WHERE id = $${i}`;
  values.push(id);
  await query(sql, values);
};

export async function deletePublisher({ id }) {
  await query("DELETE FROM publisher WHERE id = $1", [id]);
};

export async function getPublisherWithBooks({ id }) {
  const { rows } = await query(
    `SELECT p.*,
            json_agg(
              json_build_object(
                'id', b.id,
                'title', b.title,
                'status', b.status,
                'genre', b.genre
              )
            ) FILTER (WHERE b.id IS NOT NULL) as books
     FROM publisher p
     LEFT JOIN book b ON p.id = b.publisher_id
     WHERE p.id = $1
     GROUP BY p.id`,
    [id]
  );
  return rows[0];
};
