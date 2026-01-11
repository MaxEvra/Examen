// app/games/TicTacToe.jsx
"use client";

import React, { useState, useEffect, useCallback } from 'react';

const EMPTY = null;
const PLAYER = 'O';
const AI = 'X';

export default function TicTacToe({ onGameComplete, maxAttempts = 3 }) {
  const [board, setBoard] = useState(Array(9).fill(EMPTY));
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [gameState, setGameState] = useState('playing');
  const [message, setMessage] = useState('À toi de jouer ! Place ton O');
  const [winningLine, setWinningLine] = useState([]);
  const [attempts, setAttempts] = useState(0);
  const [finalOutcome, setFinalOutcome] = useState(null); 

  const winPatterns = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  const checkWinner = useCallback((currentBoard) => {
    for (const pattern of winPatterns) {
      const [a, b, c] = pattern;
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return { winner: currentBoard[a], line: pattern };
      }
    }
    if (currentBoard.every(cell => cell !== EMPTY)) {
      return { winner: 'draw', line: [] };
    }
    return null;
  }, []); // checkWinner n'a pas besoin de dépendances ici car winPatterns est constant (mais mieux vaut le définir hors ou dans un useMemo si on est puriste, ici c'est ok)

  const getEmptyCells = (currentBoard) => {
    return currentBoard
      .map((cell, index) => cell === EMPTY ? index : null)
      .filter(index => index !== null);
  };

  // --- MODIFICATION ICI : IA TOTALEMENT ALÉATOIRE ---
  const aiMove = useCallback((currentBoard) => {
    const emptyCells = getEmptyCells(currentBoard);
    
    // S'il n'y a plus de place, on ne fait rien
    if (emptyCells.length === 0) return null;

    // On choisit simplement un index au hasard parmi les cases vides
    const randomIndex = Math.floor(Math.random() * emptyCells.length);
    return emptyCells[randomIndex];
  }, []); 
  // --------------------------------------------------

  useEffect(() => {
    if (!isPlayerTurn && gameState === 'playing') {
      // Petit délai pour simuler la "réflexion" (même si c'est juste du hasard maintenant)
      const timer = setTimeout(() => {
        const move = aiMove(board);
        if (move !== null) {
          const newBoard = [...board];
          newBoard[move] = AI;
          setBoard(newBoard);

          const result = checkWinner(newBoard);
          if (result) {
            if (result.winner === AI) {
              handleRoundLost(result.line);
            } else if (result.winner === 'draw') {
              handleDraw();
            }
          } else {
            setIsPlayerTurn(true);
            setMessage('À toi de jouer !');
          }
        }
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [isPlayerTurn, gameState, board, aiMove, checkWinner]);

  const handleRoundLost = (line) => {
    setWinningLine(line);
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);

    if (newAttempts >= maxAttempts) {
      setGameState('failed');
      setFinalOutcome('failed');
      setMessage(` Échec définitif après ${maxAttempts} essais...`);
      if (onGameComplete) {
        setTimeout(() => {
          onGameComplete({ success: false, outcome: 'failed', score: 0, attempts: newAttempts });
        }, 2000);
      }
    } else {
      setGameState('lost');
      setMessage(` L'IA a gagné ! Essai ${newAttempts}/${maxAttempts} - Tu peux réessayer !`);
    }
  };

  const handleDraw = () => {
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);

    if (newAttempts >= maxAttempts) {
      setGameState('failed');
      setFinalOutcome('failed');
      setMessage(` Échec définitif après ${maxAttempts} essais...`);
      if (onGameComplete) {
        setTimeout(() => {
          onGameComplete({ success: false, outcome: 'failed', score: 0, attempts: newAttempts });
        }, 2000);
      }
    } else {
      setGameState('draw');
      setMessage(` Match nul ! Essai ${newAttempts}/${maxAttempts} - Réessaie pour gagner !`);
    }
  };

  const handlePlayerWin = (line) => {
    setWinningLine(line);
    setGameState('won');
    setFinalOutcome('successful');
    const score = Math.max(100 - (attempts * 20), 50);
    setMessage(' VICTOIRE ! Tu as battu l\'IA !');
    
    if (onGameComplete) {
      setTimeout(() => {
        onGameComplete({ success: true, outcome: 'successful', score, attempts: attempts + 1 });
      }, 2000);
    }
  };

  const handleClick = (index) => {
    if (board[index] !== EMPTY || !isPlayerTurn || gameState !== 'playing') return;

    const newBoard = [...board];
    newBoard[index] = PLAYER;
    setBoard(newBoard);

    const result = checkWinner(newBoard);
    if (result) {
      if (result.winner === PLAYER) {
        handlePlayerWin(result.line);
      } else if (result.winner === 'draw') {
        handleDraw();
      }
    } else {
      setIsPlayerTurn(false);
      setMessage('L\'IA réfléchit...');
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(EMPTY));
    setIsPlayerTurn(true);
    setGameState('playing');
    setWinningLine([]);
    setMessage('À toi de jouer ! Place ton O');
  };

  const getCellStyle = (index) => {
    const isWinning = winningLine.includes(index);
    return {
      width: '80px',
      height: '80px',
      border: '2px solid #d1d5db',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '2.5rem',
      fontWeight: 'bold',
      cursor: board[index] === EMPTY && isPlayerTurn && gameState === 'playing' ? 'pointer' : 'default',
      backgroundColor: isWinning 
        ? (board[index] === PLAYER ? '#dcfce7' : '#fecaca')
        : board[index] === PLAYER ? '#dbeafe' : board[index] === AI ? '#fee2e2' : '#f9fafb',
      color: board[index] === PLAYER ? '#2563eb' : '#dc2626',
      transition: 'all 0.2s ease',
      transform: isWinning ? 'scale(1.05)' : 'scale(1)'
    };
  };

  return (
    <div style={{ 
      backgroundColor: 'white', 
      padding: '2rem', 
      borderRadius: '1rem', 
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)', 
      maxWidth: '500px', 
      margin: '0 auto',
      textAlign: 'center'
    }}>
      <h2 style={{ marginBottom: '0.5rem', color: '#374151', fontSize: '1.8rem', fontWeight: 'bold' }}>
        ⭕ Morpion (OXO) ❌
      </h2>
      
      {/* Indicateur d'essais */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '8px',
        marginBottom: '1rem'
      }}>
        {[...Array(maxAttempts)].map((_, i) => (
          <div
            key={i}
            style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              backgroundColor: i < attempts ? '#ef4444' : '#10b981',
              transition: 'background-color 0.3s'
            }}
          />
        ))}
        <span style={{ marginLeft: '8px', fontSize: '0.875rem', color: '#6b7280' }}>
          Essai {attempts + 1}/{maxAttempts}
        </span>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 80px)',
        gap: '8px',
        justifyContent: 'center',
        marginBottom: '1.5rem'
      }}>
        {board.map((cell, index) => (
          <div
            key={index}
            onClick={() => handleClick(index)}
            style={getCellStyle(index)}
          >
            {cell}
          </div>
        ))}
      </div>

      <div style={{
        padding: '1rem',
        backgroundColor: gameState === 'won' ? '#dcfce7' 
          : gameState === 'lost' || gameState === 'failed' ? '#fecaca'
          : gameState === 'draw' ? '#fef3c7'
          : '#f0f9ff',
        color: gameState === 'won' ? '#166534'
          : gameState === 'lost' || gameState === 'failed' ? '#dc2626'
          : gameState === 'draw' ? '#92400e'
          : '#1e40af',
        borderRadius: '8px',
        marginBottom: '1rem',
        fontWeight: '500'
      }}>
        {message}
      </div>

      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        {(gameState === 'lost' || gameState === 'draw') && (
          <button
            onClick={resetGame}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '1rem'
            }}
          >
            🔄 Réessayer ({maxAttempts - attempts} essai{maxAttempts - attempts > 1 ? 's' : ''} restant{maxAttempts - attempts > 1 ? 's' : ''})
          </button>
        )}

        {gameState === 'won' && onGameComplete && (
          <button
            onClick={() => onGameComplete({ success: true, outcome: 'successful', score: Math.max(100 - (attempts * 20), 50), attempts: attempts + 1 })}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '1rem'
            }}
          >
            Continuer l'histoire →
          </button>
        )}

        {gameState === 'failed' && onGameComplete && (
          <button
            onClick={() => onGameComplete({ success: false, outcome: 'failed', score: 0, attempts })}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '1rem'
            }}
          >
            Continuer malgré l'échec →
          </button>
        )}
      </div>

      <div style={{ 
        marginTop: '1.5rem', 
        padding: '1rem', 
        backgroundColor: '#f9fafb', 
        borderRadius: '8px',
        fontSize: '0.875rem',
        color: '#6b7280'
      }}>
        <strong>Règles :</strong> Aligne 3 symboles (horizontalement, verticalement ou en diagonale) pour gagner !
        <br />Tu as {maxAttempts} essais pour réussir.
      </div>
    </div>
  );
}