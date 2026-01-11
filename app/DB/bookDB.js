import { query } from "./database.js";

export async function getAllBooks() {
  const { rows } = await query("SELECT * FROM book");
  return rows;
};

export async function getAllBooksWithAuthor() {
  const { rows } = await query(
    `SELECT b.*,
            u.id as author_id,
            u.name as author_name,
            u.firstname as author_firstname,
            u.email as author_email
     FROM book b
     LEFT JOIN authorBook ab ON b.id = ab.id_book
     LEFT JOIN users u ON ab.id_author = u.id
     ORDER BY b.created_at DESC`
  );
  return rows;
}

export async function readBook({ id }) {
  const { rows } = await query("SELECT * FROM book WHERE id = $1", [id]);
  return rows[0];
};

export async function createBook({ title, summary, genre, coverURL, publisher_id = null, status = 'draft' }) {
  const { rows } = await query(
    `INSERT INTO book (title, summary, genre, coverURL, publisher_id, status)
     VALUES ($1,$2,$3,$4,$5,$6)
     RETURNING id`,
    [title, summary, genre, coverURL, publisher_id, status]
  );
  return rows[0];
};

export async function updateBook({ id, title, summary, genre, coverURL, publisher_id, status }) {
  const fields = [];
  const values = [];
  let i = 1;
    if (title !== undefined) { fields.push(`title = $${i++}`); values.push(title); }
    if (summary !== undefined) { fields.push(`summary = $${i++}`); values.push(summary); }
    if (genre !== undefined) { fields.push(`genre = $${i++}`); values.push(genre); }
    if (coverURL !== undefined) { fields.push(`coverURL = $${i++}`); values.push(coverURL); }
    if (publisher_id !== undefined) { fields.push(`publisher_id = $${i++}`); values.push(publisher_id); }
    if (status !== undefined) { fields.push(`status = $${i++}`); values.push(status); }
    if (fields.length === 0) return;
    const sql = `UPDATE book SET ${fields.join(", ")}, updated_at = NOW() WHERE id = $${i}`;
    values.push(id);
    await query(sql, values);
};

export async function deleteBook({ id }) {
  await query("DELETE FROM book WHERE id = $1", [id]);
};

export async function getBooksByStatus(status) {
  const { rows } = await query("SELECT * FROM book WHERE status = $1", [status]);
  return rows;
};

export async function getBooksByPublisher(publisherId) {
  const { rows } = await query("SELECT * FROM book WHERE publisher_id = $1", [publisherId]);
  return rows;
};

export async function getBookWithAuthor({ id }) {
  const { rows } = await query(
    `SELECT b.*, u.id as author_id, u.name as author_name, u.firstName as author_firstName, u.email as author_email
     FROM book b
     LEFT JOIN authorBook ab ON b.id = ab.id_book
     LEFT JOIN users u ON ab.id_author = u.id
     WHERE b.id = $1`,
    [id]
  );
  return rows[0];
};
