"use client";

import React, { useState, useEffect, useCallback } from 'react';

const WORDS = [
  'aventure', 'dragon', 'magie', 'tresor', 'quete',
  'chevalier', 'princesse', 'sorcier', 'chateau', 'mystere',
  'foret', 'epee', 'bouclier', 'royaume', 'legende',
  'heros', 'monstre', 'potion', 'grimoire', 'enchante'
];

export default function HangmanGame({ 
  onGameComplete, 
  maxAttempts = 3,
  maxLives = 8,
  words = WORDS 
}) {
  const [word, setWord] = useState('');
  const [guessedLetters, setGuessedLetters] = useState(new Set());
  const [wrongLetters, setWrongLetters] = useState([]);
  const [lives, setLives] = useState(maxLives);
  const [gameState, setGameState] = useState('playing'); // playing, won, lost, failed
  const [attempts, setAttempts] = useState(0);
  const [message, setMessage] = useState('Devine le mot mystère !');
  const [score, setScore] = useState(0);

  const initGame = useCallback(() => {
    const randomWord = words[Math.floor(Math.random() * words.length)].toLowerCase();
    setWord(randomWord);
    setGuessedLetters(new Set());
    setWrongLetters([]);
    setLives(maxLives);
    setGameState('playing');
    setMessage('Devine le mot mystère !');
  }, [words, maxLives]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const normalizeChar = (char) => {
    return char.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  };

  const handleGuess = (letter) => {
    if (gameState !== 'playing' || guessedLetters.has(letter)) return;

    const newGuessed = new Set(guessedLetters);
    newGuessed.add(letter);
    setGuessedLetters(newGuessed);

    const normalizedWord = normalizeChar(word);
    const normalizedLetter = normalizeChar(letter);
    
    if (!normalizedWord.includes(normalizedLetter)) {
      const newWrongLetters = [...wrongLetters, letter];
      setWrongLetters(newWrongLetters);
      const newLives = lives - 1;
      setLives(newLives);

      if (newLives <= 0) {
        handleRoundLost();
      } else {
        setMessage(`Raté ! Il te reste ${newLives} vie${newLives > 1 ? 's' : ''}`);
      }
    } else {
      const wordLetters = new Set(normalizedWord.split(''));
      const guessedNormalized = new Set([...newGuessed].map(l => normalizeChar(l)));
      const isWon = [...wordLetters].every(l => guessedNormalized.has(l));

      if (isWon) {
        handleWin();
      } else {
        setMessage('Bien joué ! Continue...');
      }
    }
  };

  const handleRoundLost = () => {
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);

    if (newAttempts >= maxAttempts) {
      setGameState('failed');
      setMessage(`Échec définitif après ${maxAttempts} essais... Le mot était: ${word.toUpperCase()}`);
      
      if (onGameComplete) {
        setTimeout(() => {
          onGameComplete({ 
            success: false, 
            outcome: 'failed', 
            score: 0, 
            attempts: newAttempts 
          });
        }, 2500);
      }
    } else {
      setGameState('lost');
      setMessage(` Perdu ! Le mot était: ${word.toUpperCase()}. Essai ${newAttempts}/${maxAttempts}`);
    }
  };

  const handleWin = () => {
    setGameState('won');
    const roundScore = lives * 10 + (maxLives - wrongLetters.length) * 5;
    const totalScore = score + roundScore;
    setScore(totalScore);
    setMessage(`Bravo ! Tu as trouvé "${word.toUpperCase()}" ! +${roundScore} points`);

    if (onGameComplete) {
      setTimeout(() => {
        onGameComplete({ 
          success: true, 
          outcome: 'successful', 
          score: totalScore, 
          attempts: attempts + 1 
        });
      }, 2000);
    }
  };

  const retryGame = () => {
    initGame();
  };

  const getDisplayWord = () => {
    const normalizedGuessed = new Set([...guessedLetters].map(l => normalizeChar(l)));
    return word.split('').map((char, index) => {
      const normalizedChar = normalizeChar(char);
      if (normalizedGuessed.has(normalizedChar)) {
        return char.toUpperCase();
      }
      return '_';
    }).join(' ');
  };

  const HangmanDrawing = () => {
    const parts = maxLives - lives;
    return (
      <svg width="150" height="180" viewBox="0 0 150 180">
        {/* Potence */}
        <line x1="20" y1="170" x2="80" y2="170" stroke="#374151" strokeWidth="4" />
        <line x1="50" y1="170" x2="50" y2="20" stroke="#374151" strokeWidth="4" />
        <line x1="50" y1="20" x2="100" y2="20" stroke="#374151" strokeWidth="4" />
        <line x1="100" y1="20" x2="100" y2="40" stroke="#374151" strokeWidth="4" />
        
        {/* Tête */}
        {parts >= 1 && (
          <circle cx="100" cy="55" r="15" stroke="#6b7280" strokeWidth="3" fill="none" />
        )}
        {/* Corps */}
        {parts >= 2 && (
          <line x1="100" y1="70" x2="100" y2="110" stroke="#6b7280" strokeWidth="3" />
        )}
        {/* Bras gauche */}
        {parts >= 3 && (
          <line x1="100" y1="80" x2="75" y2="100" stroke="#6b7280" strokeWidth="3" />
        )}
        {/* Bras droit */}
        {parts >= 4 && (
          <line x1="100" y1="80" x2="125" y2="100" stroke="#6b7280" strokeWidth="3" />
        )}
        {/* Jambe gauche */}
        {parts >= 5 && (
          <line x1="100" y1="110" x2="75" y2="145" stroke="#6b7280" strokeWidth="3" />
        )}
        {/* Jambe droite */}
        {parts >= 6 && (
          <line x1="100" y1="110" x2="125" y2="145" stroke="#6b7280" strokeWidth="3" />
        )}
        {/* Yeux (mort) */}
        {parts >= 7 && (
          <>
            <line x1="93" y1="50" x2="97" y2="54" stroke="#ef4444" strokeWidth="2" />
            <line x1="97" y1="50" x2="93" y2="54" stroke="#ef4444" strokeWidth="2" />
            <line x1="103" y1="50" x2="107" y2="54" stroke="#ef4444" strokeWidth="2" />
            <line x1="107" y1="50" x2="103" y2="54" stroke="#ef4444" strokeWidth="2" />
          </>
        )}
        {/* Bouche triste */}
        {parts >= 8 && (
          <path d="M 93 62 Q 100 58 107 62" stroke="#ef4444" strokeWidth="2" fill="none" />
        )}
      </svg>
    );
  };

  const keyboard = 'azertyuiopqsdfghjklmwxcvbn'.split('');

  return (
    <div style={{ 
      backgroundColor: 'white', 
      padding: '2rem', 
      borderRadius: '1rem', 
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)', 
      maxWidth: '600px', 
      margin: '0 auto',
      textAlign: 'center'
    }}>
      <h2 style={{ marginBottom: '0.5rem', color: '#374151', fontSize: '1.8rem', fontWeight: 'bold' }}>
        Jeu du Pendu
      </h2>

      {/* Indicateur d'essais */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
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

      {/* Barre de vies */}
      <div style={{ maxWidth: '200px', margin: '0 auto 1rem' }}>
        <div style={{ 
          height: '8px', 
          backgroundColor: '#e5e7eb', 
          borderRadius: '4px', 
          overflow: 'hidden' 
        }}>
          <div style={{
            height: '100%',
            width: `${(lives / maxLives) * 100}%`,
            backgroundColor: lives > maxLives / 2 ? '#10b981' : lives > 2 ? '#f59e0b' : '#ef4444',
            transition: 'all 0.3s ease'
          }} />
        </div>
        <div style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '4px' }}>
          ❤️ {lives} / {maxLives} vies
        </div>
      </div>

      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center',
        gap: '2rem',
        marginBottom: '1.5rem'
      }}>
        <HangmanDrawing />
        
        <div>
          {/* Mot à deviner */}
          <div style={{
            fontSize: '2rem',
            fontWeight: 'bold',
            letterSpacing: '0.5rem',
            color: '#374151',
            marginBottom: '1rem',
            fontFamily: 'monospace'
          }}>
            {getDisplayWord()}
          </div>

          {/* Lettres incorrectes */}
          {wrongLetters.length > 0 && (
            <div style={{ marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Lettres incorrectes: </span>
              <span style={{ color: '#ef4444', fontWeight: 'bold' }}>
                {wrongLetters.join(', ').toUpperCase()}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Message */}
      <div style={{
        padding: '1rem',
        backgroundColor: gameState === 'won' ? '#dcfce7' 
          : gameState === 'lost' || gameState === 'failed' ? '#fecaca'
          : '#f0f9ff',
        color: gameState === 'won' ? '#166534'
          : gameState === 'lost' || gameState === 'failed' ? '#dc2626'
          : '#1e40af',
        borderRadius: '8px',
        marginBottom: '1.5rem',
        fontWeight: '500'
      }}>
        {message}
      </div>

      {/* Clavier */}
      {gameState === 'playing' && (
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '6px',
          marginBottom: '1.5rem'
        }}>
          {keyboard.map(letter => {
            const isGuessed = guessedLetters.has(letter);
            const isWrong = wrongLetters.includes(letter);
            const normalizedWord = normalizeChar(word);
            const isCorrect = isGuessed && normalizedWord.includes(normalizeChar(letter));
            
            return (
              <button
                key={letter}
                onClick={() => handleGuess(letter)}
                disabled={isGuessed}
                style={{
                  width: '40px',
                  height: '40px',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '1rem',
                  fontWeight: 'bold',
                  cursor: isGuessed ? 'default' : 'pointer',
                  backgroundColor: isCorrect ? '#dcfce7' 
                    : isWrong ? '#fecaca' 
                    : isGuessed ? '#e5e7eb'
                    : '#3b82f6',
                  color: isCorrect ? '#166534' 
                    : isWrong ? '#dc2626' 
                    : isGuessed ? '#9ca3af'
                    : 'white',
                  transition: 'all 0.2s ease',
                  opacity: isGuessed ? 0.7 : 1
                }}
              >
                {letter.toUpperCase()}
              </button>
            );
          })}
        </div>
      )}

      {/* Boutons d'action */}
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        {gameState === 'lost' && (
          <button
            onClick={retryGame}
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
            onClick={() => onGameComplete({ success: true, outcome: 'successful', score, attempts: attempts + 1 })}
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
    </div>
  );
}
