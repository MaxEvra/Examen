// app/games/GameRenderer.jsx
"use client";

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Button, Spin, Typography, Space } from 'antd';
import { PlayCircleOutlined, TrophyOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { getGameById, getGameConfig, resolveGameType } from './index';

const { Title, Text } = Typography;

// Chargement dynamique des composants de jeux pour optimiser les performances
const HangmanGame = dynamic(() => import('./HangmanGame'), { 
  loading: () => <GameLoading />,
  ssr: false 
});
const MatchGame = dynamic(() => import('./MatchGame'), { 
  loading: () => <GameLoading />,
  ssr: false 
});
const MemoryGame = dynamic(() => import('./MemoryGame'), { 
  loading: () => <GameLoading />,
  ssr: false 
});
const TicTacToe = dynamic(() => import('./TicTacToe'), { 
  loading: () => <GameLoading />,
  ssr: false 
});
const RockPaperScissors = dynamic(() => import('./RockPaperScissors'), { 
  loading: () => <GameLoading />,
  ssr: false 
});

// Composant de chargement
function GameLoading() {
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: 300,
      flexDirection: 'column',
      gap: 16
    }}>
      <Spin size="large" />
      <Text type="secondary">Chargement du jeu...</Text>
    </div>
  );
}

// Mapping des types vers les composants (Alias supprimés)
const GAME_COMPONENTS = {
  'hangman': HangmanGame,
  'match': MatchGame,
  'memory': MemoryGame,
  'tictactoe': TicTacToe,
  'rockpaperscissors': RockPaperScissors
};

/**
 * GameRenderer - Composant principal pour afficher les mini-jeux
 * ... (reste de la documentation inchangé)
 */
export default function GameRenderer({ 
  gameId,
  gameType, 
  gameName,
  config = {},
  onGameComplete,
  onSkipGame = null,
  showTitle = true 
}) {
  const [gameStarted, setGameStarted] = useState(!showTitle);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [gameResult, setGameResult] = useState(null);

  // Résoudre le type de jeu (gameId a priorité sur gameType)
  const resolvedType = resolveGameType(gameId || gameType);
  
  // Récupérer les infos du jeu
  const gameInfo = getGameById(resolvedType);
  const defaultConfig = getGameConfig(resolvedType);
  
  // Fusionner la config par défaut avec la config personnalisée
  const finalConfig = { ...defaultConfig, ...config };
  
  // Récupérer le composant de jeu
  const GameComponent = GAME_COMPONENTS[resolvedType];

  // Gestion de la fin du jeu
  const handleGameComplete = (result) => {
    setGameCompleted(true);
    setGameResult(result);
    
    // Note: On n'appelle pas automatiquement onGameComplete ici
    // car les jeux ont leurs propres boutons "Continuer"
  };

  const handleStartGame = () => {
    setGameStarted(true);
    setGameCompleted(false);
    setGameResult(null);
  };

  // Si le type de jeu n'est pas reconnu
  if (!GameComponent) {
    return (
      <div style={{
        padding: 48,
        textAlign: 'center',
        backgroundColor: '#fff',
        borderRadius: 12,
        border: '1px solid #f0f0f0'
      }}>
        <CloseCircleOutlined style={{ fontSize: 48, color: '#ff4d4f', marginBottom: 16 }} />
        <Title level={4} style={{ color: '#ff4d4f' }}>
          Jeu non disponible
        </Title>
        <Text type="secondary">
          Le type de jeu "{gameId || gameType}" n'est pas reconnu.
        </Text>
        {onGameComplete && (
          <div style={{ marginTop: 24 }}>
            <Button 
              type="primary" 
              onClick={() => onGameComplete({ success: false, outcome: 'skipped', score: 0 })}
            >
              Passer ce mini-jeu
            </Button>
          </div>
        )}
      </div>
    );
  }

  // Écran d'introduction
  if (!gameStarted && showTitle) {
    const displayName = gameName || gameInfo?.name || 'Mini-jeu';
    const displayEmoji = gameInfo?.emoji || '🎮';
    const displayDescription = gameInfo?.description || 'Complétez ce mini-jeu pour continuer l\'histoire';

    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
        textAlign: 'center',
        minHeight: 400,
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: 16
      }}>
        <div style={{ fontSize: 80, marginBottom: 24 }}>
          {displayEmoji}
        </div>
        
        <Title level={2} style={{ color: 'white', marginBottom: 8 }}>
          {displayName}
        </Title>
        
        <Text style={{ 
          color: 'rgba(255,255,255,0.9)', 
          fontSize: 18, 
          marginBottom: 24,
          maxWidth: 400
        }}>
          {displayDescription}
        </Text>

        {/* Info sur les conditions de réussite/échec */}
        <div style={{
          padding: '16px 24px',
          background: 'rgba(255,255,255,0.15)',
          borderRadius: 12,
          marginBottom: 24,
          maxWidth: 400
        }}>
          <Text style={{ color: 'white', display: 'block', marginBottom: 8 }}>
            <strong>Objectif:</strong> Réussis ce mini-jeu pour continuer !
          </Text>
          
          {finalConfig.maxAttempts && (
            <Text style={{ color: 'rgba(255,255,255,0.9)', display: 'block', fontSize: 14 }}>
              Tu as <strong>{finalConfig.maxAttempts} essais</strong> pour réussir
            </Text>
          )}
          
          {finalConfig.timeLimit && (
            <Text style={{ color: 'rgba(255,255,255,0.9)', display: 'block', fontSize: 14 }}>
              Temps limite: <strong>{Math.floor(finalConfig.timeLimit / 60)} min {finalConfig.timeLimit % 60 > 0 ? `${finalConfig.timeLimit % 60} sec` : ''}</strong>
            </Text>
          )}
          
          {finalConfig.maxLives && !finalConfig.maxAttempts && (
            <Text style={{ color: 'rgba(255,255,255,0.9)', display: 'block', fontSize: 14 }}>
              Tu as <strong>{finalConfig.maxLives} vies</strong>
            </Text>
          )}
        </div>

        <Space direction="vertical" size="middle">
          <Button
            type="primary"
            size="large"
            icon={<PlayCircleOutlined />}
            onClick={handleStartGame}
            style={{
              height: 56,
              paddingInline: 48,
              fontSize: 18,
              background: '#10b981',
              borderColor: '#10b981'
            }}
          >
            Commencer le jeu
          </Button>

          {onSkipGame && (
            <Button
              type="text"
              size="small"
              onClick={() => onSkipGame()}
              style={{ color: 'rgba(255,255,255,0.6)' }}
            >
              Passer ce jeu (mode test)
            </Button>
          )}
        </Space>
      </div>
    );
  }

  // Afficher le jeu
  return (
    <div style={{ minHeight: 400 }}>
      <GameComponent 
        onGameComplete={onGameComplete || handleGameComplete}
        {...finalConfig}
      />
    </div>
  );
}