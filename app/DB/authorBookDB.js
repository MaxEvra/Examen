import { query } from "./database.js";

// Assign an author to a book (one book can only have one author)
export async function assignAuthorToBook({ authorId, bookId }) {
  const { rows } = await query(
    `INSERT INTO authorBook (id_author, id_book)
     VALUES ($1, $2)
     ON CONFLICT (id_book) DO UPDATE
     SET id_author = $1
     RETURNING *`,
    [authorId, bookId]
  );
  return rows[0];
};

// Get the author of a book
export async function getBookAuthor({ bookId }) {
  const { rows } = await query(
    `SELECT ab.*, u.name, u.firstName, u.email
     FROM authorBook ab
     JOIN users u ON ab.id_author = u.id
     WHERE ab.id_book = $1`,
    [bookId]
  );
  return rows[0];
};

// Get all books written by an author
export async function getAuthorBooks({ authorId }) {
  const { rows } = await query(
    `SELECT ab.*, b.title, b.summary, b.genre, b.coverURL, b.status, b.publisher_id
     FROM authorBook ab
     JOIN book b ON ab.id_book = b.id
     WHERE ab.id_author = $1
     ORDER BY b.created_at DESC`,
    [authorId]
  );
  return rows;
};

// Update the author of a book
export async function updateBookAuthor({ bookId, newAuthorId }) {
  await query(
    `UPDATE authorBook SET id_author = $1 WHERE id_book = $2`,
    [newAuthorId, bookId]
  );
};

// Remove author assignment from a book
export async function removeBookAuthor({ bookId }) {
  await query("DELETE FROM authorBook WHERE id_book = $1", [bookId]);
};

// Get all author-book relationships
export async function getAllAuthorBookRelationships() {
  const { rows } = await query(
    `SELECT ab.*,
            u.name as author_name,
            u.firstName as author_firstName,
            u.email as author_email,
            b.title as book_title,
            b.status as book_status
     FROM authorBook ab
     JOIN users u ON ab.id_author = u.id
     JOIN book b ON ab.id_book = b.id
     ORDER BY b.created_at DESC`
  );
  return rows;
};
