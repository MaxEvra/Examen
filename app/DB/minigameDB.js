import { query } from "./database.js";

const TABLE = "minigame";

export async function listMinigames({ type } = {}) {
  const params = [];
  let sql = `SELECT * FROM ${TABLE}`;
  if (type) {
    params.push(type);
    sql += " WHERE type = $1";
  }
  sql += " ORDER BY name ASC";
  const { rows } = await query(sql, params);
  return rows;
}

export async function readMinigame(id) {
  const { rows } = await query(`SELECT * FROM ${TABLE} WHERE id = $1`, [id]);
  return rows[0];
}

export async function createMinigame({ name, type, description, config }) {
  const { rows } = await query(
    `INSERT INTO ${TABLE} (name, type, description, config)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [name, type, description || null, config || {}]
  );
  return rows[0];
}

export async function updateMinigame({ id, name, type, description, config }) {
  // Build dynamic update query for partial updates
  const fields = [];
  const values = [];
  let paramIndex = 1;

  if (name !== undefined) {
    fields.push(`name = $${paramIndex++}`);
    values.push(name);
  }
  if (type !== undefined) {
    fields.push(`type = $${paramIndex++}`);
    values.push(type);
  }
  if (description !== undefined) {
    fields.push(`description = $${paramIndex++}`);
    values.push(description);
  }
  if (config !== undefined) {
    fields.push(`config = $${paramIndex++}`);
    values.push(config);
  }

  if (fields.length === 0) {
    throw new Error("No fields to update");
  }

  fields.push(`updated_at = NOW()`);
  values.push(id);

  const { rows } = await query(
    `UPDATE ${TABLE}
     SET ${fields.join(', ')}
     WHERE id = $${paramIndex}
     RETURNING *`,
    values
  );
  return rows[0];
}

export async function deleteMinigame(id) {
  await query(`DELETE FROM ${TABLE} WHERE id = $1`, [id]);
}
