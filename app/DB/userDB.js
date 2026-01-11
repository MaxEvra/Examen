import { query } from "./database.js";

export async function getallUsers() {
  const { rows } = await query("SELECT * FROM users");
  return rows;
};

export async function readUser({ id }) {
  const { rows } = await query("SELECT * FROM users WHERE id = $1", [id]);
  return rows[0];
};

export async function readUserByEmail(email) {
  const { rows } = await query("SELECT * FROM users WHERE email = $1", [email]);
  return rows[0];
};

export async function createUser({ name, firstName, email, hashPassword, isAgeMajor, isActive, role }) {
  const { rows } = await query(
    `INSERT INTO users (name, firstName, email, hashPassword, isAgeMajor, isActive, role)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING id`,
    [name, firstName, email, hashPassword, isAgeMajor, isActive ?? true, role]
  );
  return rows[0];
};

export async function updateUser({ id, name, firstName, email, hashPassword, isAgeMajor, isActive, role }) {
  const fields = [];
  const values = [];
  let i = 1;

  if (name) { fields.push(`name = $${i++}`); values.push(name); }
  if (firstName) { fields.push(`firstName = $${i++}`); values.push(firstName); }
  if (email) { fields.push(`email = $${i++}`); values.push(email); }
  if (hashPassword) { fields.push(`hashPassword = $${i++}`); values.push(hashPassword); }
  if (isAgeMajor !== undefined) { fields.push(`isAgeMajor = $${i++}`); values.push(isAgeMajor); }
  if (isActive !== undefined) { fields.push(`isActive = $${i++}`); values.push(isActive); }
  if (role) { fields.push(`role = $${i++}`); values.push(role); }

  if (fields.length === 0) {
    throw new Error('No fields to update');
  }

  const sql = `UPDATE users SET ${fields.join(", ")} WHERE id = $${i}`;
  values.push(id);
  const result = await query(sql, values);
  return result;
};

export async function deleteUser({ id }) {
  await query("DELETE FROM users WHERE id = $1", [id]);
};
