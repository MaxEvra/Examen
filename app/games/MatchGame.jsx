"use client";

import React, { useState, useEffect, useCallback } from 'react';

const ALL_ANIMALS = [
  { id: 'chat', emoji: '🐱', name: 'Chat' },
  { id: 'chien', emoji: '🐶', name: 'Chien' },
  { id: 'lion', emoji: '🦁', name: 'Lion' },
  { id: 'ours', emoji: '🐻', name: 'Ours' },
  { id: 'lapin', emoji: '🐰', name: 'Lapin' },
  { id: 'renard', emoji: '🦊', name: 'Renard' },
  { id: 'panda', emoji: '🐼', name: 'Panda' },
  { id: 'singe', emoji: '🐵', name: 'Singe' },
  { id: 'tigre', emoji: '🐯', name: 'Tigre' },
  { id: 'loup', emoji: '🐺', name: 'Loup' },
  { id: 'hibou', emoji: '🦉', name: 'Hibou' },
  { id: 'dauphin', emoji: '🐬', name: 'Dauphin' }
];

const shuffleArray = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

const getRandomAnimals = (count = 6) => {
  const shuffled = shuffleArray(ALL_ANIMALS);
  return shuffled.slice(0, count);
};

export default function MatchGame({ onGameComplete, maxLives = 3 }) {
  const [animals, setAnimals] = useState([]);
  const [shuffledNames, setShuffledNames] = useState([]);
  const [shuffledEmojis, setShuffledEmojis] = useState([]);
  const [matched, setMatched] = useState([]);
  const [draggedId, setDraggedId] = useState(null);
  const [lives, setLives] = useState(maxLives);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState('Associe chaque nom à son animal !');
  const [gameState, setGameState] = useState('playing');
  const [lastAction, setLastAction] = useState(null); 

  const initGame = useCallback(() => {
    const randomAnimals = getRandomAnimals(6);
    setAnimals(randomAnimals);
    setShuffledNames(shuffleArray(randomAnimals));
    setShuffledEmojis(shuffleArray(randomAnimals));
    setMatched([]);
    setLives(maxLives);
    setScore(0);
    setMessage('Glisse chaque nom vers son animal !');
    setGameState('playing');
    setLastAction(null);
  }, [maxLives]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  useEffect(() => {
    if (animals.length > 0 && matched.length === animals.length && gameState === 'playing') {
      setGameState('won');
      setMessage(`Bravo ! Tu as tout associé ! Score: ${score} points`);
      
      if (onGameComplete) {
        setTimeout(() => {
          onGameComplete({ 
            success: true, 
            outcome: 'successful', 
            score: score,
            lives: lives
          });
        }, 2000);
      }
    }
  }, [matched, animals, gameState, score, lives, onGameComplete]);

  const handleDragStart = (e, id) => {
    if (matched.includes(id) || gameState !== 'playing') return;
    setDraggedId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, targetId) => {
    e.preventDefault();
    if (gameState !== 'playing' || !draggedId) return;

    if (draggedId === targetId) {
      setMatched(prev => [...prev, targetId]);
      const pointsEarned = 10 + (lives * 5);
      setScore(prev => prev + pointsEarned);
      setMessage(`Parfait ! +${pointsEarned} points`);
      setLastAction({ type: 'success', id: targetId });
    } else {
      const newLives = lives - 1;
      setLives(newLives);
      setLastAction({ type: 'error', id: targetId });

      if (newLives <= 0) {
        setGameState('failed');
        setMessage(`Plus de vies ! Tu n'as pas réussi à tout associer...`);
        
        if (onGameComplete) {
          setTimeout(() => {
            onGameComplete({ 
              success: false, 
              outcome: 'failed', 
              score: score,
              lives: 0
            });
          }, 2000);
        }
      } else {
        const animal = animals.find(a => a.id === targetId);
        setMessage(`Raté ! Ce n'est pas ${animal?.name}. Il te reste ${newLives} vie${newLives > 1 ? 's' : ''}`);
      }
    }

    setDraggedId(null);
  };

  const handleTouchStart = (e, id) => {
    if (matched.includes(id) || gameState !== 'playing') return;
    setDraggedId(id);
  };

  const handleTouchEnd = (e, targetId) => {
    if (gameState !== 'playing' || !draggedId) return;
    handleDrop(e, targetId);
  };

  return (
    <div style={{ 
      backgroundColor: 'white', 
      padding: '2rem', 
      borderRadius: '1rem', 
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)', 
      maxWidth: '700px', 
      margin: '0 auto'
    }}>
      <h2 style={{ 
        textAlign: 'center', 
        marginBottom: '0.5rem', 
        color: '#374151', 
        fontSize: '1.8rem', 
        fontWeight: 'bold' 
      }}>
        🔗 Association d'Animaux
      </h2>

      {/* Indicateur de vies */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '1rem'
      }}>
        {[...Array(maxLives)].map((_, i) => (
          <span
            key={i}
            style={{
              fontSize: '1.5rem',
              opacity: i < lives ? 1 : 0.3,
              transition: 'all 0.3s ease',
              transform: i < lives ? 'scale(1)' : 'scale(0.8)'
            }}
          >
            ❤️
          </span>
        ))}
        <span style={{ marginLeft: '8px', fontSize: '0.875rem', color: '#6b7280' }}>
          {lives} vie{lives > 1 ? 's' : ''} restante{lives > 1 ? 's' : ''}
        </span>
      </div>

      {/* Score et progression */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0.75rem 1rem',
        backgroundColor: '#f9fafb',
        borderRadius: '8px',
        marginBottom: '1.5rem'
      }}>
        <div>
          <span style={{ color: '#6b7280' }}>Score: </span>
          <strong style={{ color: '#f59e0b', fontSize: '1.1rem' }}>{score}</strong>
        </div>
        <div>
          <span style={{ color: '#6b7280' }}>Progression: </span>
          <strong style={{ color: '#10b981' }}>{matched.length}/{animals.length}</strong>
        </div>
      </div>

      {/* Message */}
      <div style={{
        textAlign: 'center',
        padding: '0.75rem',
        backgroundColor: gameState === 'won' ? '#dcfce7' 
          : gameState === 'failed' ? '#fecaca'
          : lastAction?.type === 'success' ? '#dcfce7'
          : lastAction?.type === 'error' ? '#fecaca'
          : '#f0f9ff',
        color: gameState === 'won' ? '#166534'
          : gameState === 'failed' ? '#dc2626'
          : lastAction?.type === 'success' ? '#166534'
          : lastAction?.type === 'error' ? '#dc2626'
          : '#1e40af',
        borderRadius: '8px',
        marginBottom: '1.5rem',
        fontWeight: '500',
        transition: 'all 0.3s ease'
      }}>
        {message}
      </div>

      {/* Zone de jeu */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '2rem',
        marginBottom: '1.5rem'
      }}>
        {/* Colonne des noms (à glisser) */}
        <div>
          <h3 style={{ 
            textAlign: 'center', 
            marginBottom: '1rem', 
            color: '#6b7280',
            fontSize: '0.875rem',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            📝 Noms
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {shuffledNames.map(animal => {
              const isMatched = matched.includes(animal.id);
              const isDragging = draggedId === animal.id;
              
              return (
                <div
                  key={animal.id}
                  draggable={!isMatched && gameState === 'playing'}
                  onDragStart={(e) => handleDragStart(e, animal.id)}
                  onTouchStart={(e) => handleTouchStart(e, animal.id)}
                  style={{
                    padding: '1rem',
                    backgroundColor: isMatched ? '#dcfce7' : isDragging ? '#dbeafe' : '#f9fafb',
                    border: `2px solid ${isMatched ? '#10b981' : isDragging ? '#3b82f6' : '#e5e7eb'}`,
                    borderRadius: '10px',
                    cursor: isMatched || gameState !== 'playing' ? 'default' : 'grab',
                    opacity: isMatched ? 0.6 : 1,
                    textAlign: 'center',
                    fontWeight: '600',
                    color: isMatched ? '#166534' : '#374151',
                    transition: 'all 0.2s ease',
                    transform: isDragging ? 'scale(1.05)' : 'scale(1)',
                    boxShadow: isDragging ? '0 4px 12px rgba(59,130,246,0.3)' : 'none'
                  }}
                >
                  {animal.name}
                  {isMatched && ' ✓'}
                </div>
              );
            })}
          </div>
        </div>

        {/* Colonne des emojis (cibles) */}
        <div>
          <h3 style={{ 
            textAlign: 'center', 
            marginBottom: '1rem', 
            color: '#6b7280',
            fontSize: '0.875rem',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            Animaux
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {shuffledEmojis.map(animal => {
              const isMatched = matched.includes(animal.id);
              const isLastSuccess = lastAction?.type === 'success' && lastAction?.id === animal.id;
              const isLastError = lastAction?.type === 'error' && lastAction?.id === animal.id;
              
              return (
                <div
                  key={animal.id}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, animal.id)}
                  onTouchEnd={(e) => handleTouchEnd(e, animal.id)}
                  style={{
                    padding: '1rem',
                    backgroundColor: isMatched ? '#dcfce7' 
                      : isLastSuccess ? '#dcfce7'
                      : isLastError ? '#fecaca'
                      : '#f9fafb',
                    border: `2px dashed ${isMatched ? '#10b981' : '#d1d5db'}`,
                    borderRadius: '10px',
                    textAlign: 'center',
                    fontSize: '2.5rem',
                    transition: 'all 0.2s ease',
                    opacity: isMatched ? 0.8 : 1,
                    animation: isLastSuccess ? 'pulse 0.5s ease' : isLastError ? 'shake 0.3s ease' : 'none'
                  }}
                >
                  {animal.emoji}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Boutons d'action */}
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        {gameState === 'playing' && (
          <button
            onClick={initGame}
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
            Recommencer
          </button>
        )}

        {gameState === 'won' && onGameComplete && (
          <button
            onClick={() => onGameComplete({ success: true, outcome: 'successful', score, lives })}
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
            onClick={() => onGameComplete({ success: false, outcome: 'failed', score, lives: 0 })}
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

      {/* Instructions */}
      <div style={{ 
        marginTop: '1.5rem', 
        padding: '1rem', 
        backgroundColor: '#f9fafb', 
        borderRadius: '8px',
        fontSize: '0.875rem',
        color: '#6b7280'
      }}>
        <strong>Comment jouer :</strong>
        <ul style={{ margin: '0.5rem 0 0 1.5rem', padding: 0 }}>
          <li>Glisse chaque nom vers l'emoji correspondant</li>
          <li>Tu as {maxLives} vies - chaque erreur en enlève une</li>
          <li>Associe tous les animaux pour gagner !</li>
        </ul>
      </div>

      <style jsx>{`
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
      `}</style>
    </div>
  );
}
