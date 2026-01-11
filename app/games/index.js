// app/games/index.js
"use client";

// Export des composants de jeux
export { default as HangmanGame } from './HangmanGame';
export { default as MatchGame } from './MatchGame';
export { default as MemoryGame } from './MemoryGame';
export { default as TicTacToe } from './TicTacToe';
export { default as RockPaperScissors } from './RockPaperScissors';
export { default as GameRenderer } from './GameRenderer';
export { default as MinigamePlayer } from './MinigamePlayer';

// Informations sur chaque jeu (utilisé par GameRenderer)
export const GAMES = {
  hangman: {
    id: 'hangman',
    name: 'Le Pendu',
    emoji: '📝',
    description: 'Devinez le mot mystère lettre par lettre avant que le pendu ne soit complet !',
    difficulty: 'medium',
    estimatedTime: '2-3 min',
    defaultConfig: {
      maxAttempts: 3,
      maxLives: 8
    }
  },
  match: {
    id: 'match',
    name: 'Association',
    emoji: '🔗',
    description: 'Associez chaque élément à son correspondant en glissant-déposant.',
    difficulty: 'easy',
    estimatedTime: '1-2 min',
    defaultConfig: {
      maxAttempts: 3,
      maxLives: 3
    }
  },
  memory: {
    id: 'memory',
    name: 'Memory',
    emoji: '🧠',
    description: 'Retrouvez toutes les paires de cartes identiques avant la fin du temps !',
    difficulty: 'medium',
    estimatedTime: '2-4 min',
    defaultConfig: {
      maxAttempts: 3,
      timeLimit: 120,
      difficulty: 'medium'
    }
  },
  tictactoe: {
    id: 'tictactoe',
    name: 'Morpion',
    emoji: '⭕',
    description: 'Alignez 3 symboles avant l\'IA pour gagner !',
    difficulty: 'medium',
    estimatedTime: '1-2 min',
    defaultConfig: {
      maxAttempts: 3
    }
  },
  rockpaperscissors: {
    id: 'rockpaperscissors',
    name: 'Feu-Eau-Plante',
    emoji: '🔥',
    description: 'Premier à 3 victoires contre l\'IA gagne la partie !',
    difficulty: 'easy',
    estimatedTime: '1-2 min',
    defaultConfig: {
      maxAttempts: 3
    }
  }
};

/**
 * Récupère les informations d'un jeu par son ID
 * @param {string} gameId - ID du jeu (hangman, match, memory, tictactoe, rockpaperscissors)
 * @returns {object|null} Informations du jeu ou null si non trouvé
 */
export function getGameById(gameId) {
  if (!gameId) return null;
  return GAMES[gameId.toLowerCase()] || null;
}

/**
 * Récupère la configuration par défaut d'un jeu
 * @param {string} gameId - ID du jeu
 * @returns {object} Configuration par défaut du jeu
 */
export function getGameConfig(gameId) {
  const game = getGameById(gameId);
  return game?.defaultConfig || { maxAttempts: 3 };
}

/**
 * Liste tous les jeux disponibles
 * @returns {array} Liste des jeux
 */
export function getAllGames() {
  return Object.values(GAMES);
}

/**
 * Résout un type de jeu vers son ID normalisé (minuscules)
 * @param {string} type - Type du jeu
 * @returns {string} ID normalisé du jeu
 */
export function resolveGameType(type) {
  if (!type) return null;
  return type.toLowerCase();
}