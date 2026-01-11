"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';

const EMOJI_SETS = {
  animals: ['🐶', '🐱', '🐼', '🦊', '🦁', '🐯', '🐨', '🐮', '🐷', '🐸', '🐵', '🦄'],
  food: ['🍎', '🍕', '🍔', '🍟', '🌮', '🍣', '🍩', '🍪', '🧁', '🍰', '🍫', '🍬'],
  nature: ['🌸', '🌺', '🌻', '🌷', '🌹', '🍀', '🌴', '🌵', '🍁', '🌲', '⭐', '🌙'],
  fantasy: ['🏰', '🗡️', '🛡️', '👑', '💎', '🔮', '🧙', '🐉', '🦄', '⚔️', '🏹', '🪄']
};

const DIFFICULTY_CONFIG = {
  easy: { pairs: 6, cols: 4, timeLimit: 120 },
  medium: { pairs: 8, cols: 4, timeLimit: 120 },
  hard: { pairs: 10, cols: 5, timeLimit: 120 }
};

const shuffleArray = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export default function MemoryGame({ 
  onGameComplete, 
  timeLimit = 120, 
  difficulty = 'medium',
  emojiSet = 'fantasy'
}) {
  const [cards, setCards] = useState([]);
  const [flippedCards, setFlippedCards] = useState([]);
  const [matchedPairs, setMatchedPairs] = useState([]);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(timeLimit);
  const [gameState, setGameState] = useState('intro'); 
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState('');
  const [combo, setCombo] = useState(0);
  const timerRef = useRef(null);
  const config = DIFFICULTY_CONFIG[difficulty];

  const initGame = useCallback(() => {
    const emojis = EMOJI_SETS[emojiSet] || EMOJI_SETS.fantasy;
    const selectedEmojis = shuffleArray(emojis).slice(0, config.pairs);
    const cardPairs = [...selectedEmojis, ...selectedEmojis].map((emoji, index) => ({
      id: index,
      emoji,
      isFlipped: false,
      isMatched: false
    }));
    
    setCards(shuffleArray(cardPairs));
    setFlippedCards([]);
    setMatchedPairs([]);
    setMoves(0);
    setTime(timeLimit);
    setScore(0);
    setCombo(0);
    setMessage('');
  }, [config.pairs, emojiSet, timeLimit]);

  // Timer
  useEffect(() => {
    if (gameState === 'playing' && time > 0) {
      timerRef.current = setInterval(() => {
        setTime(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleTimeUp();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timerRef.current);
    }
  }, [gameState]);

  useEffect(() => {
    if (gameState === 'playing' && matchedPairs.length === config.pairs) {
      clearInterval(timerRef.current);
      setGameState('won');
      const timeBonus = Math.floor(time * 2);
      const finalScore = score + timeBonus;
      setScore(finalScore);
      setMessage(` Victoire ! Temps restant: ${formatTime(time)} (+${timeBonus} bonus)`);

      if (onGameComplete) {
        setTimeout(() => {
          onGameComplete({ 
            success: true, 
            outcome: 'successful', 
            score: finalScore,
            timeRemaining: time,
            moves 
          });
        }, 2000);
      }
    }
  }, [matchedPairs, config.pairs, gameState, time, score, moves, onGameComplete]);

  const handleTimeUp = () => {
    setGameState('failed');
    setMessage(`⏰ Temps écoulé ! Tu as trouvé ${matchedPairs.length}/${config.pairs} paires.`);

    if (onGameComplete) {
      setTimeout(() => {
        onGameComplete({ 
          success: false, 
          outcome: 'failed', 
          score: score,
          pairsFound: matchedPairs.length,
          totalPairs: config.pairs,
          moves 
        });
      }, 2000);
    }
  };

  const startGame = () => {
    initGame();
    setGameState('playing');
  };

  const handleCardClick = (cardId) => {
    if (gameState !== 'playing') return;
    
    const card = cards.find(c => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched || flippedCards.length >= 2) return;

    const newCards = cards.map(c => 
      c.id === cardId ? { ...c, isFlipped: true } : c
    );
    setCards(newCards);

    const newFlipped = [...flippedCards, card];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(prev => prev + 1);
      
      if (newFlipped[0].emoji === newFlipped[1].emoji) {
        // Match trouvé !
        const newCombo = combo + 1;
        setCombo(newCombo);
        const points = 10 * newCombo;
        setScore(prev => prev + points);
        setMessage(`✨ Paire trouvée ! +${points} points ${newCombo > 1 ? `(Combo x${newCombo})` : ''}`);
        
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            c.emoji === newFlipped[0].emoji ? { ...c, isMatched: true } : c
          ));
          setMatchedPairs(prev => [...prev, newFlipped[0].emoji]);
          setFlippedCards([]);
        }, 500);
      } else {
        setCombo(0);
        setMessage('Pas de correspondance...');
        
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            !c.isMatched ? { ...c, isFlipped: false } : c
          ));
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimeColor = () => {
    if (time > 60) return '#10b981';
    if (time > 30) return '#f59e0b';
    return '#ef4444';
  };

  if (gameState === 'intro') {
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
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem', color: '#374151' }}>
          Jeu de Mémoire
        </h2>
        
        <div style={{ 
          fontSize: '4rem', 
          marginBottom: '1.5rem',
          animation: 'bounce 1s infinite'
        }}>
          🃏
        </div>

        <div style={{
          padding: '1rem',
          backgroundColor: '#fef3c7',
          borderRadius: '8px',
          marginBottom: '1.5rem'
        }}>
          <p style={{ color: '#92400e', fontWeight: '500', margin: 0 }}>
            Tu as <strong>{formatTime(timeLimit)}</strong> pour trouver toutes les paires !
          </p>
        </div>

        <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
          Trouve les {config.pairs} paires d'emojis avant la fin du temps.
          <br />
          Plus tu enchaînes les paires, plus tu gagnes de points !
        </p>

        <button
          onClick={startGame}
          style={{
            padding: '1rem 3rem',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontSize: '1.2rem',
            fontWeight: 'bold',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          Commencer ! 🎮
        </button>

        <div style={{ 
          marginTop: '1.5rem', 
          padding: '1rem', 
          backgroundColor: '#f9fafb', 
          borderRadius: '8px',
          fontSize: '0.875rem',
          color: '#6b7280'
        }}>
          <strong>Conseils :</strong>
          <ul style={{ margin: '0.5rem 0 0 1.5rem', padding: 0, textAlign: 'left' }}>
            <li>Mémorise la position des cartes</li>
            <li>Enchaîne les paires pour des combos !</li>
            <li>Attention au temps qui file...</li>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      backgroundColor: 'white', 
      padding: '1.5rem', 
      borderRadius: '1rem', 
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)', 
      maxWidth: '600px', 
      margin: '0 auto'
    }}>
      <h2 style={{ 
        textAlign: 'center', 
        marginBottom: '1rem', 
        color: '#374151', 
        fontSize: '1.5rem', 
        fontWeight: 'bold' 
      }}>
       Jeu de Mémoire
      </h2>

      {/* Barre d'informations */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0.75rem 1rem',
        backgroundColor: '#f9fafb',
        borderRadius: '10px',
        marginBottom: '1rem',
        flexWrap: 'wrap',
        gap: '0.5rem'
      }}>
        {/* Timer */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.5rem'
        }}>
          <span style={{ fontSize: '1.2rem' }}>⏱️</span>
          <span style={{ 
            fontSize: '1.3rem', 
            fontWeight: 'bold',
            color: getTimeColor(),
            fontFamily: 'monospace'
          }}>
            {formatTime(time)}
          </span>
        </div>

        {/* Progression */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>Paires:</span>
          <strong style={{ color: '#10b981' }}>{matchedPairs.length}/{config.pairs}</strong>
        </div>

        {/* Coups */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>Coups:</span>
          <strong>{moves}</strong>
        </div>

        {/* Score */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>Score:</span>
          <strong style={{ color: '#f59e0b' }}>{score}</strong>
        </div>
      </div>

      {/* Barre de progression du temps */}
      <div style={{ 
        height: '6px', 
        backgroundColor: '#e5e7eb', 
        borderRadius: '3px', 
        overflow: 'hidden',
        marginBottom: '1rem'
      }}>
        <div style={{
          height: '100%',
          width: `${(time / timeLimit) * 100}%`,
          backgroundColor: getTimeColor(),
          transition: 'all 0.3s ease'
        }} />
      </div>

      {/* Message / Combo */}
      {(message || combo > 1) && (
        <div style={{
          textAlign: 'center',
          marginBottom: '1rem',
          padding: '0.5rem',
          backgroundColor: combo > 1 ? '#fef3c7' : '#f0f9ff',
          borderRadius: '8px',
          fontWeight: '500',
          color: combo > 1 ? '#92400e' : '#1e40af'
        }}>
          {combo > 1 && <span style={{ marginRight: '8px' }}>🔥 Combo x{combo}</span>}
          {message}
        </div>
      )}

      {/* Grille de cartes */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${config.cols}, 1fr)`,
        gap: '8px',
        marginBottom: '1rem'
      }}>
        {cards.map(card => (
          <div
            key={card.id}
            onClick={() => handleCardClick(card.id)}
            style={{
              aspectRatio: '1',
              backgroundColor: card.isMatched ? '#dcfce7' 
                : card.isFlipped ? '#dbeafe' 
                : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              background: card.isMatched ? '#dcfce7' 
                : card.isFlipped ? '#dbeafe' 
                : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: card.isMatched ? '2px solid #10b981' : '2px solid transparent',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: card.isFlipped || card.isMatched ? '2rem' : '1.5rem',
              cursor: gameState === 'playing' && !card.isFlipped && !card.isMatched ? 'pointer' : 'default',
              transition: 'all 0.3s ease',
              transform: card.isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              opacity: card.isMatched ? 0.7 : 1,
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}
          >
            {card.isFlipped || card.isMatched ? card.emoji : '❓'}
          </div>
        ))}
      </div>

      {/* Boutons d'action */}
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        {gameState === 'won' && onGameComplete && (
          <button
            onClick={() => onGameComplete({ success: true, outcome: 'successful', score, timeRemaining: time, moves })}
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
            onClick={() => onGameComplete({ success: false, outcome: 'failed', score, pairsFound: matchedPairs.length, moves })}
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

      {/* Message de fin */}
      {(gameState === 'won' || gameState === 'failed') && (
        <div style={{
          marginTop: '1rem',
          padding: '1rem',
          backgroundColor: gameState === 'won' ? '#dcfce7' : '#fecaca',
          borderRadius: '8px',
          textAlign: 'center',
          color: gameState === 'won' ? '#166534' : '#dc2626',
          fontWeight: '500'
        }}>
          {message}
        </div>
      )}

      <style jsx>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  );
}
