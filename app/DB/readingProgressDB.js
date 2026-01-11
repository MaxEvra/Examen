import { query } from './database.js';

/**
 * Récupérer la progression d'un utilisateur pour un livre
 */
export async function getReadingProgress(userId, bookId) {
  const sql = `
    SELECT * FROM reading_progress
    WHERE user_id = $1 AND book_id = $2
  `;
  const result = await query(sql, [userId, bookId]);
  return result.rows[0] || null;
}

/**
 * Créer une nouvelle progression de lecture
 */
export async function createReadingProgress(userId, bookId, currentNodeId = 'start') {
  const now = new Date().toISOString();
  const initialProgressData = {
    currentNodeId,
    startedAt: now,
    lastPlayedAt: now,
    history: [],
    visitedNodes: [currentNodeId],
    completedMinigames: [],
    stats: {
      totalScenes: 0,
      visitedScenes: currentNodeId === 'start' ? 1 : 0,
      totalChoices: 0,
      choicesMade: 0,
      minigamesPlayed: 0,
      minigamesSucceeded: 0,
      minigamesFailed: 0,
      endingsReached: 0
    },
    metadata: {
      bookVersion: '1.0',
      readingMode: 'normal'
    }
  };

  const sql = `
    INSERT INTO reading_progress (user_id, book_id, current_node_id, progress_data)
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `;

  const result = await query(sql, [
    userId,
    bookId,
    currentNodeId,
    JSON.stringify(initialProgressData)
  ]);

  return result.rows[0];
}

/**
 * Mettre à jour la progression de lecture
 */
export async function updateReadingProgress(userId, bookId, updates) {
  // D'abord récupérer la progression actuelle
  const current = await getReadingProgress(userId, bookId);
  if (!current) {
    throw new Error('Progression not found');
  }

  const currentData = current.progress_data;
  const now = new Date().toISOString();

  // Mettre à jour les données de progression
  const updatedData = { ...currentData };

  // Mise à jour du nœud actuel
  if (updates.currentNodeId) {
    updatedData.currentNodeId = updates.currentNodeId;

    // Ajouter à la liste des nœuds visités si pas déjà visité
    if (!updatedData.visitedNodes.includes(updates.currentNodeId)) {
      updatedData.visitedNodes.push(updates.currentNodeId);
      updatedData.stats.visitedScenes++;
    }
  }

  // Ajouter une entrée dans l'historique
  if (updates.choiceMade || updates.minigameResult) {
    const historyEntry = {
      nodeId: current.current_node_id
    };

    if (updates.sceneId) historyEntry.sceneId = updates.sceneId;
    if (updates.minigameId) historyEntry.minigameId = updates.minigameId;
    if (updates.choiceMade) {
      historyEntry.choiceMade = updates.choiceMade;
      updatedData.stats.choicesMade++;
    }
    if (updates.minigameResult) {
      historyEntry.minigameResult = updates.minigameResult;

      // Ajouter aux mini-jeux complétés
      updatedData.completedMinigames.push({
        minigameId: updates.minigameId,
        nodeId: current.current_node_id,
        success: updates.minigameResult.success
      });

      updatedData.stats.minigamesPlayed++;
      if (updates.minigameResult.success) {
        updatedData.stats.minigamesSucceeded++;
      } else {
        updatedData.stats.minigamesFailed++;
      }
    }

    updatedData.history.push(historyEntry);
  }

  // Mettre à jour lastPlayedAt
  updatedData.lastPlayedAt = now;

  // Vérifier si c'est un nœud de fin
  if (updates.isEndNode) {
    updatedData.stats.endingsReached++;
  }

  const sql = `
    UPDATE reading_progress
    SET current_node_id = $1,
        progress_data = $2,
        updated_at = NOW(),
        completed = $3
    WHERE user_id = $4 AND book_id = $5
    RETURNING *
  `;

  const result = await query(sql, [
    updates.currentNodeId || current.current_node_id,
    JSON.stringify(updatedData),
    updates.isEndNode || false,
    userId,
    bookId
  ]);

  return result.rows[0];
}

/**
 * Supprimer/réinitialiser la progression
 */
export async function deleteReadingProgress(userId, bookId) {
  const sql = `
    DELETE FROM reading_progress
    WHERE user_id = $1 AND book_id = $2
    RETURNING *
  `;

  const result = await query(sql, [userId, bookId]);
  return result.rows[0] || null;
}

/**
 * Récupérer toutes les progressions d'un utilisateur
 */
export async function getAllUserProgress(userId) {
  const sql = `
    SELECT rp.*, b.title as book_title, b.genre, b.coverurl
    FROM reading_progress rp
    JOIN book b ON rp.book_id = b.id
    WHERE rp.user_id = $1
    ORDER BY rp.updated_at DESC
  `;

  const result = await query(sql, [userId]);
  return result.rows;
}
