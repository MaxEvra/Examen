import { query } from "./database.js";

// Assign an editor to a publisher (one editor can only be assigned to one publisher)
export async function assignEditorToPublisher({ editorId, publisherId }) {
  const { rows } = await query(
    `INSERT INTO editor_publisher (editor_id, publisher_id)
     VALUES ($1, $2)
     ON CONFLICT (editor_id) DO UPDATE
     SET publisher_id = $2, assigned_at = NOW()
     RETURNING *`,
    [editorId, publisherId]
  );
  return rows[0];
};

// Get the publisher assigned to an editor
export async function getEditorPublisher({ editorId }) {
  const { rows } = await query(
    `SELECT ep.*, p.name as publisher_name, p.description as publisher_description
     FROM editor_publisher ep
     JOIN publisher p ON ep.publisher_id = p.id
     WHERE ep.editor_id = $1`,
    [editorId]
  );
  return rows[0];
};

// Get all editors assigned to a specific publisher
export async function getPublisherEditors({ publisherId }) {
  const { rows } = await query(
    `SELECT ep.*, u.id as editor_id, u.name, u.firstName, u.email
     FROM editor_publisher ep
     JOIN users u ON ep.editor_id = u.id
     WHERE ep.publisher_id = $1`,
    [publisherId]
  );
  return rows;
};

// Remove an editor from their publisher assignment
export async function removeEditorFromPublisher({ editorId }) {
  await query("DELETE FROM editor_publisher WHERE editor_id = $1", [editorId]);
};

// Get all editor-publisher assignments
export async function getAllEditorPublisherAssignments() {
  const { rows } = await query(
    `SELECT ep.*,
            u.name as editor_name,
            u.firstName as editor_firstName,
            u.email as editor_email,
            p.name as publisher_name
     FROM editor_publisher ep
     JOIN users u ON ep.editor_id = u.id
     JOIN publisher p ON ep.publisher_id = p.id
     ORDER BY ep.assigned_at DESC`
  );
  return rows;
};
