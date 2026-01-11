import { query } from "./database.js";

export async function getAllCollections() {
  const { rows } = await query(`
    SELECT c.*,
           u.name as author_name,
           u.firstName as author_firstName,
           b.title as book_title,
           p.name as publisher_name
    FROM collection c
    LEFT JOIN users u ON c.id_author = u.id
    LEFT JOIN book b ON c.id_book = b.id
    LEFT JOIN publisher p ON c.publisher_id = p.id
    ORDER BY c.id DESC
  `);
  return rows;
};

export async function readCollection({ id }) {
  const { rows } = await query(
    `SELECT c.*,
            u.name as author_name,
            u.firstName as author_firstName,
            b.title as book_title,
            p.name as publisher_name
     FROM collection c
     LEFT JOIN users u ON c.id_author = u.id
     LEFT JOIN book b ON c.id_book = b.id
     LEFT JOIN publisher p ON c.publisher_id = p.id
     WHERE c.id = $1`,
    [id]
  );
  return rows[0];
};

export async function createCollection({ name, id_author, id_book, publisher_id = null }) {
  const { rows } = await query(
    `INSERT INTO collection (name, id_author, id_book, publisher_id)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [name, id_author, id_book, publisher_id]
  );
  return rows[0];
};

export async function updateCollection({ id, name, id_author, id_book, publisher_id }) {
  const fields = [];
  const values = [];
  let i = 1;

  if (name !== undefined) { fields.push(`name = $${i++}`); values.push(name); }
  if (id_author !== undefined) { fields.push(`id_author = $${i++}`); values.push(id_author); }
  if (id_book !== undefined) { fields.push(`id_book = $${i++}`); values.push(id_book); }
  if (publisher_id !== undefined) { fields.push(`publisher_id = $${i++}`); values.push(publisher_id); }

  if (fields.length === 0) return;

  const sql = `UPDATE collection SET ${fields.join(", ")} WHERE id = $${i}`;
  values.push(id);
  await query(sql, values);
};

export async function deleteCollection({ id }) {
  await query("DELETE FROM collection WHERE id = $1", [id]);
};

export async function getCollectionsByPublisher(publisherId) {
  const { rows } = await query(
    `SELECT c.*,
            u.name as author_name,
            u.firstName as author_firstName,
            b.title as book_title
     FROM collection c
     LEFT JOIN users u ON c.id_author = u.id
     LEFT JOIN book b ON c.id_book = b.id
     WHERE c.publisher_id = $1
     ORDER BY c.id DESC`,
    [publisherId]
  );
  return rows;
};

export async function getCollectionsByAuthor(authorId) {
  const { rows } = await query(
    `SELECT c.*,
            b.title as book_title,
            p.name as publisher_name
     FROM collection c
     LEFT JOIN book b ON c.id_book = b.id
     LEFT JOIN publisher p ON c.publisher_id = p.id
     WHERE c.id_author = $1
     ORDER BY c.id DESC`,
    [authorId]
  );
  return rows;
};

export async function isBookInPublisherCollection({ bookId, publisherId }) {
  const { rows } = await query(
    `SELECT 1 FROM collection WHERE id_book = $1 AND publisher_id = $2 LIMIT 1`,
    [bookId, publisherId]
  );
  return rows.length > 0;
};
