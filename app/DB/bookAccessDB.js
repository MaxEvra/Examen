import { query } from "./database.js";

// Return true when the user is book owner (authorBook) or collaborator with edit rights
export async function userCanEditBook({ bookId, userId }) {
  const { rows } = await query(
    `
    SELECT
      EXISTS (
        SELECT 1 FROM authorBook WHERE id_book = $1 AND id_author = $2
      ) AS is_owner,
      EXISTS (
        SELECT 1 FROM bookCollaborator WHERE id_book = $1 AND id_user = $2 AND permission = 'edit'
      ) AS is_collaborator,
      EXISTS (
        SELECT 1
        FROM editor_publisher ep
        JOIN collection c ON c.publisher_id = ep.publisher_id AND c.id_book = $1
        WHERE ep.editor_id = $2
      ) AS is_editor_collection
    `,
    [bookId, userId]
  );

  if (rows.length === 0) return false;
  const { is_owner, is_collaborator, is_editor_collection } = rows[0];
  return is_owner || is_collaborator || is_editor_collection;
}

// Owner or any collaborator (view or edit)
export async function userHasBookAccess({ bookId, userId }) {
  const { rows } = await query(
    `
    SELECT
      EXISTS (
        SELECT 1 FROM authorBook WHERE id_book = $1 AND id_author = $2
      ) AS is_owner,
      EXISTS (
        SELECT 1 FROM bookCollaborator WHERE id_book = $1 AND id_user = $2
      ) AS is_collaborator,
      EXISTS (
        SELECT 1
        FROM editor_publisher ep
        JOIN collection c ON c.publisher_id = ep.publisher_id AND c.id_book = $1
        WHERE ep.editor_id = $2
      ) AS is_editor_collection
    `,
    [bookId, userId]
  );

  if (rows.length === 0) return false;
  const { is_owner, is_collaborator, is_editor_collection } = rows[0];
  return is_owner || is_collaborator || is_editor_collection;
}

export async function addCollaborator({ bookId, userId, permission = "edit", addedBy }) {
  const { rows } = await query(
    `
    INSERT INTO bookCollaborator (id_book, id_user, permission, added_by)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (id_book, id_user) DO UPDATE
    SET permission = EXCLUDED.permission, added_by = EXCLUDED.added_by, updated_at = NOW()
    RETURNING *
    `,
    [bookId, userId, permission, addedBy]
  );
  return rows[0];
}

export async function removeCollaborator({ bookId, userId }) {
  await query(
    "DELETE FROM bookCollaborator WHERE id_book = $1 AND id_user = $2",
    [bookId, userId]
  );
}

export async function listCollaborators({ bookId }) {
  const { rows } = await query(
    `
    SELECT bc.*, u.name, u.firstname, u.email
    FROM bookCollaborator bc
    JOIN users u ON bc.id_user = u.id
    WHERE bc.id_book = $1
    ORDER BY bc.created_at DESC
    `,
    [bookId]
  );
  return rows;
}

export async function listUserCollaborationsForBooks({ bookIds, userId }) {
  if (!bookIds || bookIds.length === 0) return [];
  const { rows } = await query(
    `
    SELECT id_book
    FROM bookCollaborator
    WHERE id_user = $1 AND id_book = ANY($2::int[])
    `,
    [userId, bookIds]
  );
  return rows;
}

export async function logBookAction({ bookId, userId, log }) {
  await query(
    `
    INSERT INTO bookLog (log, id_user, id_book)
    VALUES ($1, $2, $3)
    `,
    [log, userId, bookId]
  );
}

export async function getBookLogs({ bookId }) {
  const { rows } = await query(
    `
    SELECT bl.*, u.name, u.firstname, u.email
    FROM bookLog bl
    JOIN users u ON bl.id_user = u.id
    WHERE bl.id_book = $1
    ORDER BY bl.created_at DESC
    `,
    [bookId]
  );
  return rows;
}

export async function getEditableBooksForUser(userId) {
  const { rows } = await query(
    `
    SELECT DISTINCT
      b.*,
      CASE WHEN ab.id_author = $1 THEN true ELSE false END AS is_owner,
      bc.permission AS collaborator_permission
    FROM book b
    LEFT JOIN authorBook ab ON b.id = ab.id_book
    LEFT JOIN bookCollaborator bc ON b.id = bc.id_book AND bc.id_user = $1
    WHERE ab.id_author = $1 OR bc.id_user = $1
    ORDER BY b.created_at DESC
    `,
    [userId]
  );
  return rows;
}
