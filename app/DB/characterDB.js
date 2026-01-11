import { query } from "./database.js";

export async function createUserCharacter({
  userId,
  name,
  skinIndex,
  shirtIndex,
  pantsIndex,
  eyeIndex,
  mouthIndex,
  hairIndex,
  skinUrl,
  shirtUrl,
  pantsUrl,
  eyeUrl,
  mouthUrl,
  hairUrl,
}) {
  const { rows } = await query(
    `INSERT INTO user_character (user_id, name, skin_index, shirt_index, pants_index, eye_index, mouth_index, hair_index, skin_url, shirt_url, pants_url, eye_url, mouth_url, hair_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
     RETURNING id`,
    [userId, name, skinIndex, shirtIndex, pantsIndex, eyeIndex, mouthIndex, hairIndex, skinUrl, shirtUrl, pantsUrl, eyeUrl, mouthUrl, hairUrl]
  );
  return rows[0];
}

export async function readUserCharacters(userId) {
  const { rows } = await query("SELECT * FROM user_character WHERE user_id = $1", [userId]);
  return rows;
}

export async function readUserCharacterById(id) {
  const { rows } = await query("SELECT * FROM user_character WHERE id = $1", [id]);
  return rows[0];
}

export async function updateUserCharacter({
  id,
  name,
  skinIndex,
  shirtIndex,
  pantsIndex,
  eyeIndex,
  mouthIndex,
  hairIndex,
  skinUrl,
  shirtUrl,
  pantsUrl,
  eyeUrl,
  mouthUrl,
  hairUrl,
}) {
  const fields = [];
  const values = [];
  let i = 1;

  if (name) {
    fields.push(`name = $${i++}`);
    values.push(name);
  }
  if (skinIndex !== undefined) {
    fields.push(`skin_index = $${i++}`);
    values.push(skinIndex);
  }
  if (shirtIndex !== undefined) {
    fields.push(`shirt_index = $${i++}`);
    values.push(shirtIndex);
  }
  if (pantsIndex !== undefined) {
    fields.push(`pants_index = $${i++}`);
    values.push(pantsIndex);
  }
  if (eyeIndex !== undefined) {
    fields.push(`eye_index = $${i++}`);
    values.push(eyeIndex);
  }
  if (mouthIndex !== undefined) {
    fields.push(`mouth_index = $${i++}`);
    values.push(mouthIndex);
  }
  if (hairIndex !== undefined) {
    fields.push(`hair_index = $${i++}`);
    values.push(hairIndex);
  }
  if (skinUrl !== undefined) {
    fields.push(`skin_url = $${i++}`);
    values.push(skinUrl);
  }
  if (shirtUrl !== undefined) {
    fields.push(`shirt_url = $${i++}`);
    values.push(shirtUrl);
  }
  if (pantsUrl !== undefined) {
    fields.push(`pants_url = $${i++}`);
    values.push(pantsUrl);
  }
  if (eyeUrl !== undefined) {
    fields.push(`eye_url = $${i++}`);
    values.push(eyeUrl);
  }
  if (mouthUrl !== undefined) {
    fields.push(`mouth_url = $${i++}`);
    values.push(mouthUrl);
  }
  if (hairUrl !== undefined) {
    fields.push(`hair_url = $${i++}`);
    values.push(hairUrl);
  }

  const sql = `UPDATE user_character SET ${fields.join(", ")} WHERE id = $${i}`;
  values.push(id);
  await query(sql, values);
}

export async function deleteUserCharacter(id) {
  await query("DELETE FROM user_character WHERE id = $1", [id]);
}

export async function clearCharacterPartUrlAndIndex({ partKey, imageUrl }) {
  let urlColumn;
  let indexColumn;

  if (partKey === "skin") {
    urlColumn = "skin_url";
    indexColumn = "skin_index";
  } else if (partKey === "pants") {
    urlColumn = "pants_url";
    indexColumn = "pants_index";
  } else if (partKey === "shirts") {
    urlColumn = "shirt_url";
    indexColumn = "shirt_index";
  } else if (partKey === "eyes") {
    urlColumn = "eye_url";
    indexColumn = "eye_index";
  } else if (partKey === "mouth") {
    urlColumn = "mouth_url";
    indexColumn = "mouth_index";
  } else if (partKey === "hairs") {
    urlColumn = "hair_url";
    indexColumn = "hair_index";
  } else {
    urlColumn = `${partKey.slice(0, -1)}_url`;
    indexColumn = `${partKey.slice(0, -1)}_index`;
  }

  await query(
    `UPDATE user_character SET ${urlColumn} = NULL, ${indexColumn} = 0 WHERE ${urlColumn} = $1`,
    [imageUrl]
  );
}

