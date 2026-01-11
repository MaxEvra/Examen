import { query } from "./database.js";

const TABLE = "event";

export async function listScenes({ bookId }) {
  const params = [];
  let sql = `SELECT * FROM ${TABLE}`;
  if (bookId) {
    params.push(bookId);
    sql += " WHERE book_id = $1";
  }
  sql += " ORDER BY id ASC";
  const { rows } = await query(sql, params);
  return rows;
}

export async function readScene(id) {
  const { rows } = await query(`SELECT * FROM ${TABLE} WHERE id = $1`, [id]);
  return rows[0];
}

export async function createScene({ bookId, title, background, contentHtml, characters, isStart }) {
  const { rows } = await query(
    `INSERT INTO ${TABLE} (book_id, title, background, content_html, characters, is_start)
     VALUES ($1,$2,$3,$4,$5,$6)
     RETURNING *`,
    [bookId, title, background, contentHtml, JSON.stringify(characters || []), !!isStart]
  );
  return rows[0];
}

export async function updateScene({ id, title, background, contentHtml, characters, isStart }) {
  const { rows } = await query(
    `UPDATE ${TABLE}
     SET title = $1,
         background = $2,
         content_html = $3,
         characters = $4,
         is_start = $5,
         updated_at = NOW()
     WHERE id = $6
     RETURNING *`,
    [title, background, contentHtml, JSON.stringify(characters || []), !!isStart, id]
  );
  return rows[0];
}

export async function deleteScene(id) {
  await query(`DELETE FROM ${TABLE} WHERE id = $1`, [id]);
}
