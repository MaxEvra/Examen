// app/games/RockPaperScissors.jsx
"use client";

import React, { useState } from 'react';

const CHOICES = [
  { id: 'fire', name: 'Feu', emoji: '🔥', beats: 'plant', losesTo: 'water' },
  { id: 'water', name: 'Eau', emoji: '💧', beats: 'fire', losesTo: 'plant' },
  { id: 'plant', name: 'Plante', emoji: '🌿', beats: 'water', losesTo: 'fire' }
];

const WINS_NEEDED = 3;

export default function RockPaperScissors({ onGameComplete, maxAttempts = 3 }) {
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [playerChoice, setPlayerChoice] = useState(null);
  const [aiChoice, setAiChoice] = useState(null);
  const [roundResult, setRoundResult] = useState(null);
  const [gameState, setGameState] = useState('choosing');
  const [message, setMessage] = useState('Choisis ton élément ! Premier à 3 victoires !');
  const [roundHistory, setRoundHistory] = useState([]);
  const [attempts, setAttempts] = useState(0);
  const [finalOutcome, setFinalOutcome] = useState(null);

  const getWinner = (player, ai) => {
    if (player === ai) return 'draw';
    const playerChoice = CHOICES.find(c => c.id === player);
    if (playerChoice.beats === ai) return 'win';
    return 'lose';
  };

  const getAiChoice = () => {
    const randomIndex = Math.floor(Math.random() * CHOICES.length);
    return CHOICES[randomIndex];
  };

  const getResultMessage = (playerPick, aiPick, result) => {
    if (result === 'draw') {
      return `${playerPick.emoji} = ${aiPick.emoji} ! Égalité ! 🤝`;
    }
    
    const winMessages = {
      'fire-plant': '🔥 Le Feu brûle la Plante !',
      'water-fire': '💧 L\'Eau éteint le Feu !',
      'plant-water': '🌿 La Plante absorbe l\'Eau !'
    };
    
    const loseMessages = {
      'fire-water': '💧 L\'Eau éteint ton Feu !',
      'water-plant': '🌿 La Plante absorbe ton Eau !',
      'plant-fire': '🔥 Le Feu brûle ta Plante !'
    };

    if (result === 'win') {
      const key = `${playerPick.id}-${aiPick.id}`;
      return `${winMessages[key]} Tu marques un point ! 🎉`;
    } else {
      const key = `${playerPick.id}-${aiPick.id}`;
      return `${loseMessages[key]} L'IA marque un point ! 😢`;
    }
  };

  const handleChoice = (choice) => {
    if (gameState !== 'choosing') return;

    const aiPick = getAiChoice();
    const result = getWinner(choice.id, aiPick.id);

    setPlayerChoice(choice);
    setAiChoice(aiPick);
    setRoundResult(result);
    setGameState('showing');

    let newPlayerScore = playerScore;
    let newAiScore = aiScore;

    if (result === 'win') {
      newPlayerScore = playerScore + 1;
      setPlayerScore(newPlayerScore);
    } else if (result === 'lose') {
      newAiScore = aiScore + 1;
      setAiScore(newAiScore);
    }

    setMessage(getResultMessage(choice, aiPick, result));

    setRoundHistory(prev => [...prev, {
      player: choice,
      ai: aiPick,
      result
    }]);

    if (newPlayerScore >= WINS_NEEDED) {
      handleMatchWin();
    } else if (newAiScore >= WINS_NEEDED) {
      handleMatchLoss();
    }
  };

  const handleMatchWin = () => {
    setGameState('won');
    setFinalOutcome('successful');
    setMessage('VICTOIRE ! Tu as gagné la partie ! ');
    
    if (onGameComplete) {
      setTimeout(() => {
        onGameComplete({ 
          success: true, 
          outcome: 'successful', 
          score: 100 - (attempts * 20), 
          attempts: attempts + 1 
        });
      }, 2000);
    }
  };

  const handleMatchLoss = () => {
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);

    if (newAttempts >= maxAttempts) {
      setGameState('failed');
      setFinalOutcome('failed');
      setMessage(`Échec définitif après ${maxAttempts} essais...`);
      
      if (onGameComplete) {
        setTimeout(() => {
          onGameComplete({ 
            success: false, 
            outcome: 'failed', 
            score: 0, 
            attempts: newAttempts 
          });
        }, 2000);
      }
    } else {
      setGameState('lost');
      setMessage(`Défaite... L'IA a gagné cette manche. Essai ${newAttempts}/${maxAttempts}`);
    }
  };

  const continueGame = () => {
    if (gameState === 'showing') {
      setPlayerChoice(null);
      setAiChoice(null);
      setRoundResult(null);
      setGameState('choosing');
      setMessage('Choisis ton élément !');
    }
  };

  const retryGame = () => {
    setPlayerScore(0);
    setAiScore(0);
    setPlayerChoice(null);
    setAiChoice(null);
    setRoundResult(null);
    setGameState('choosing');
    setMessage('Choisis ton élément ! Premier à 3 victoires !');
    setRoundHistory([]);
  };

  const ScoreIndicator = ({ score, label, color }) => (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>{label}</div>
      <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'center' }}>
        {[...Array(WINS_NEEDED)].map((_, i) => (
          <div
            key={i}
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              backgroundColor: i < score ? color : '#e5e7eb',
              transition: 'all 0.3s ease',
              transform: i < score ? 'scale(1.1)' : 'scale(1)'
            }}
          />
        ))}
      </div>
    </div>
  );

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
         Feu-Eau-Plante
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

      {/* Score de la manche */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        gap: '3rem', 
        marginBottom: '2rem',
        padding: '1rem',
        backgroundColor: '#f9fafb',
        borderRadius: '12px'
      }}>
        <ScoreIndicator score={playerScore} label="Toi" color="#10b981" />
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          fontSize: '1.5rem', 
          fontWeight: 'bold',
          color: '#6b7280'
        }}>
          VS
        </div>
        <ScoreIndicator score={aiScore} label="IA" color="#ef4444" />
      </div>

      {/* Zone de choix */}
      {gameState === 'choosing' && (
        <div style={{ marginBottom: '2rem' }}>
          <p style={{ color: '#6b7280', marginBottom: '1rem' }}>Clique sur ton choix :</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
            {CHOICES.map(choice => (
              <button
                key={choice.id}
                onClick={() => handleChoice(choice)}
                style={{
                  width: '100px',
                  height: '100px',
                  border: '3px solid #d1d5db',
                  borderRadius: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '3rem',
                  cursor: 'pointer',
                  backgroundColor: '#ffffff',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.1)';
                  e.currentTarget.style.borderColor = '#3b82f6';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(59,130,246,0.3)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.borderColor = '#d1d5db';
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                }}
              >
                <span>{choice.emoji}</span>
                <span style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>
                  {choice.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Affichage du duel */}
      {(gameState === 'showing' || gameState === 'won' || gameState === 'lost' || gameState === 'failed') && playerChoice && aiChoice && (
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            gap: '2rem',
            marginBottom: '1rem'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>Toi</div>
              <div style={{
                width: '100px',
                height: '100px',
                border: `3px solid ${roundResult === 'win' ? '#10b981' : roundResult === 'lose' ? '#ef4444' : '#f59e0b'}`,
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '3rem',
                backgroundColor: roundResult === 'win' ? '#dcfce7' : roundResult === 'lose' ? '#fecaca' : '#fef3c7'
              }}>
                {playerChoice.emoji}
              </div>
            </div>

            <div style={{ 
              fontSize: '2rem', 
              fontWeight: 'bold',
              color: roundResult === 'win' ? '#10b981' : roundResult === 'lose' ? '#ef4444' : '#f59e0b'
            }}>
              {roundResult === 'win' ? '>' : roundResult === 'lose' ? '<' : '='}
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>IA</div>
              <div style={{
                width: '100px',
                height: '100px',
                border: `3px solid ${roundResult === 'lose' ? '#10b981' : roundResult === 'win' ? '#ef4444' : '#f59e0b'}`,
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '3rem',
                backgroundColor: roundResult === 'lose' ? '#dcfce7' : roundResult === 'win' ? '#fecaca' : '#fef3c7'
              }}>
                {aiChoice.emoji}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Message */}
      <div style={{
        padding: '1rem',
        backgroundColor: gameState === 'won' ? '#dcfce7' 
          : gameState === 'lost' || gameState === 'failed' ? '#fecaca'
          : roundResult === 'win' ? '#dcfce7'
          : roundResult === 'lose' ? '#fecaca'
          : roundResult === 'draw' ? '#fef3c7'
          : '#f0f9ff',
        color: gameState === 'won' ? '#166534'
          : gameState === 'lost' || gameState === 'failed' ? '#dc2626'
          : roundResult === 'win' ? '#166534'
          : roundResult === 'lose' ? '#dc2626'
          : roundResult === 'draw' ? '#92400e'
          : '#1e40af',
        borderRadius: '8px',
        marginBottom: '1.5rem',
        fontWeight: '500',
        fontSize: gameState === 'won' || gameState === 'failed' ? '1.1rem' : '1rem'
      }}>
        {message}
      </div>

      {/* Boutons d'action */}
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        {gameState === 'showing' && (
          <button
            onClick={continueGame}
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
            Continuer le duel
          </button>
        )}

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
            Réessayer ({maxAttempts - attempts} essai{maxAttempts - attempts > 1 ? 's' : ''} restant{maxAttempts - attempts > 1 ? 's' : ''})
          </button>
        )}

        {gameState === 'won' && onGameComplete && (
          <button
            onClick={() => onGameComplete({ success: true, outcome: 'successful', score: 100 - (attempts * 20), attempts: attempts + 1 })}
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

      {/* Historique */}
      {roundHistory.length > 0 && (
        <div style={{ 
          marginTop: '1.5rem', 
          padding: '1rem', 
          backgroundColor: '#f9fafb', 
          borderRadius: '8px'
        }}>
          <h4 style={{ fontWeight: '600', marginBottom: '0.5rem', color: '#374151', fontSize: '0.875rem' }}>
            📜 Historique :
          </h4>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            {roundHistory.map((round, index) => (
              <div 
                key={index}
                style={{
                  padding: '0.25rem 0.5rem',
                  backgroundColor: round.result === 'win' ? '#dcfce7' : round.result === 'lose' ? '#fecaca' : '#fef3c7',
                  borderRadius: '4px',
                  fontSize: '0.875rem'
                }}
              >
                {round.player.emoji} vs {round.ai.emoji}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Règles */}
      <div style={{ 
        marginTop: '1rem', 
        padding: '0.75rem', 
        backgroundColor: '#f0f9ff', 
        borderRadius: '8px',
        fontSize: '0.75rem',
        color: '#6b7280'
      }}>
        <strong>Règles :</strong> 🔥 &gt; 🌿 &gt; 💧 &gt; 🔥 | Premier à {WINS_NEEDED} victoires gagne ! Tu as {maxAttempts} essais.
      </div>
    </div>
  );
}
