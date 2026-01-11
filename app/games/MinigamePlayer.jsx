// app/games/MinigamePlayer.jsx
"use client";

import React, { useState } from 'react';
import GameRenderer from './GameRenderer';
import { resolveGameType } from './index';

/**
 * @param {object} minigame - Données du mini-jeu depuis la DB (id, name, type, description, config)
 * @param {array} choices 
 * @param {function} onChoiceClick - Callback pour continuer l'histoire
 * @param {boolean} showIntro 
 */
export default function MinigamePlayer({ 
  minigame, 
  choices = [], 
  onChoiceClick,
  showIntro = true 
}) {
  const [gameCompleted, setGameCompleted] = useState(false);
  const [gameResult, setGameResult] = useState(null);

  const handleGameComplete = (result) => {
    setGameCompleted(true);
    setGameResult(result);
    
    const choiceLabel = result.success ? 'Succès' : 'Échec';
    const choice = choices.find(c => c.label === choiceLabel);
    
    if (choice && onChoiceClick) {
      setTimeout(() => {
        onChoiceClick(choice);
      }, 500);
    }
  };

  const handleSkipGame = () => {
    const successChoice = choices.find(c => c.label === 'Succès');
    if (successChoice && onChoiceClick) {
      onChoiceClick(successChoice);
    }
  };

  if (!minigame || !minigame.type) {
    return (
      <div style={{
        padding: 48,
        textAlign: 'center',
        backgroundColor: '#fff',
        borderRadius: 12,
        minHeight: 300,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🎮</div>
        <p style={{ color: '#666', marginBottom: 24 }}>
          Mini-jeu: {minigame?.name || 'Non configuré'}
        </p>
        <p style={{ color: '#999', fontSize: 14, marginBottom: 24 }}>
          Ce mini-jeu n'a pas de type défini. Choisissez le résultat:
        </p>
        {choices.length > 0 && (
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            {choices.map((choice, index) => (
              <button
                key={index}
                onClick={() => onChoiceClick && onChoiceClick(choice)}
                style={{
                  padding: '16px 32px',
                  backgroundColor: choice.label === 'Succès' ? '#10b981' : '#6b7280',
                  color: 'white',
                  border: 'none',
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontSize: 16,
                  fontWeight: 600,
                  transition: 'transform 0.2s, box-shadow 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.05)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                {choice.label === 'Succès' ? '✓ ' : '✗ '}{choice.label}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  let config = minigame.config || {};
  if (typeof config === 'string') {
    try {
      config = JSON.parse(config);
    } catch (e) {
      console.warn('Erreur parsing config minigame:', e);
      config = {};
    }
  }

  const gameType = resolveGameType(minigame.type);

  return (
    <GameRenderer
      gameType={gameType}
      gameName={minigame.name}
      config={config}
      onGameComplete={handleGameComplete}
      onSkipGame={process.env.NODE_ENV === 'development' ? handleSkipGame : null}
      showTitle={showIntro}
    />
  );
}
