"use client";

import { useEffect, useState } from "react";
import { Card, Col, Row, Space, Spin, Tag, Typography, Button, Modal, Radio, Select, message } from "antd";
import { SaveOutlined } from "@ant-design/icons";
import Image from "next/image";
import { useParams } from "next/navigation";
import { colors } from "@/styles/colors";
import MinigamePlayer from "@/games/MinigamePlayer";
import { characterParts } from "@/data/characterParts";

const { Title, Text, Paragraph } = Typography;

const CHARACTER_ELEMENTS = ["skin", "shirts", "pants", "eyes", "hairs", "mouth"];

function getPartUrl(partKey, character) {
  const list = characterParts[partKey];
  if (!list || list.length === 0) return "";

  let backendKeyPrefix = partKey;

  // Handle plural to singular conversion for backend keys
  if (partKey === "shirts") {
    backendKeyPrefix = "shirt";
  } else if (partKey === "pants") {
    backendKeyPrefix = partKey;
  } else if (partKey === "eyes") {
    backendKeyPrefix = "eye";
  } else if (partKey === "hairs") {
    backendKeyPrefix = "hair";
  }
  // "skin" and "mouth" are already singular or correctly mapped

  const backendIndexKey = `${backendKeyPrefix}_index`;
  const backendUrlKey = `${backendKeyPrefix}_url`;

  // Prioritize URL from backend if available
  if (character?.[backendUrlKey]) {
    return character[backendUrlKey];
  }

  // Fallback to index if URL is not provided
  const index = character?.[backendIndexKey];
  if (index === undefined || index === null || index < 0 || index >= list.length) {
    return "";
  }
  return list[index];
}

export default function BookDetailPage() {
  const params = useParams();
  const bookId = params?.id;
  const [book, setBook] = useState(null);
  const [scenes, setScenes] = useState([]);
  const [minigames, setMinigames] = useState([]);
  const [storyFlow, setStoryFlow] = useState(null);
  const [currentNodeId, setCurrentNodeId] = useState('start');
  const [loading, setLoading] = useState(true);
  const [userCharacters, setUserCharacters] = useState([]);
  const [characterChoiceOpen, setCharacterChoiceOpen] = useState(false);
  const [characterChoiceMode, setCharacterChoiceMode] = useState("author");
  const [selectedUserCharacterId, setSelectedUserCharacterId] = useState(null);
  const [mainCharacterOverride, setMainCharacterOverride] = useState(null);
  const [characterChoiceMade, setCharacterChoiceMade] = useState(false);
  const [charactersLoadFailed, setCharactersLoadFailed] = useState(false);
  const [hasStartedReading, setHasStartedReading] = useState(false);
  const [progress, setProgress] = useState(null);
  const [progressLoading, setProgressLoading] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [bookRes, scenesRes, minigamesRes, storyFlowRes, progressRes] = await Promise.all([
          fetch(`/api/books/${bookId}`),
          fetch(`/api/scenes?bookId=${bookId}`),
          fetch('/api/minigames'),
          fetch(`/api/books/${bookId}/story-flow`),
          fetch(`/api/reading-progress/${bookId}`),
        ]);

        if (!bookRes.ok) throw new Error("Livre introuvable");

        const bookData = await bookRes.json();
        const scenesData = scenesRes.ok ? await scenesRes.json() : [];
        const minigamesData = minigamesRes.ok ? await minigamesRes.json() : [];
        const storyFlowData = storyFlowRes.ok ? await storyFlowRes.json() : null;
        const progressData = progressRes.ok ? await progressRes.json() : null;

        setBook(bookData);
        setScenes(scenesData);
        setMinigames(minigamesData);
        setStoryFlow(storyFlowData?.storyFlow || null);

        // Charger la progression si elle existe
        if (progressData?.progress) {
          setProgress(progressData.progress);
          setCurrentNodeId(progressData.progress.progress_data.currentNodeId);
          setHasStartedReading(progressData.progress.progress_data.currentNodeId !== 'start');
          setCharacterChoiceMade(true);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (bookId) load();
  }, [bookId]);

  useEffect(() => {
    async function loadUserCharacters() {
      try {
        setCharactersLoadFailed(false);
        const res = await fetch("/api/characters", { cache: "no-store" });
        if (!res.ok) {
          setCharactersLoadFailed(true);
          return;
        }
        const data = await res.json();
        setUserCharacters(data);
      } catch (err) {
        console.error(err);
        setCharactersLoadFailed(true);
      }
    }
    loadUserCharacters();
  }, []);

  useEffect(() => {
    setCurrentNodeId('start');
    setCharacterChoiceMade(false);
    setMainCharacterOverride(null);
    setSelectedUserCharacterId(null);
    setCharacterChoiceMode("author");
    setHasStartedReading(false);
  }, [bookId]);

  // Trouver le noeud actuel dans le story flow
  const currentNode = storyFlow?.nodes?.find(n => n.id === currentNodeId);

  // Détecter si c'est un mini-jeu
  const isMinigame = currentNode?.nodeType === 'minigame' || currentNode?.id?.startsWith('minigame-');

  // Trouver la scène actuelle basée sur le sceneId du noeud
  const currentScene = scenes.find(s => s.id === currentNode?.sceneId);

  // Trouver le mini-jeu actuel basé sur le minigameId du noeud
  const currentMinigame = minigames.find(m => m.id === currentNode?.minigameId);

  // Récupérer les choix disponibles pour le noeud actuel
  const choices = currentNode?.choices || [];

  function applyMainCharacterOverride(scene, override) {
    if (!scene || !override || !Array.isArray(scene.characters) || scene.characters.length === 0) return scene;
    const targetIndex = scene.characters.findIndex((char) => char.id === "hero");
    const resolvedIndex = targetIndex >= 0 ? targetIndex : 0;
    const baseCharacter = scene.characters[resolvedIndex];
    const updatedCharacter = {
      ...baseCharacter,
      characterId: override.id,
      name: override.name,
      src: null,
      skin_index: override.skin_index,
      shirt_index: override.shirt_index,
      pants_index: override.pants_index,
      eye_index: override.eye_index,
      mouth_index: override.mouth_index,
      hair_index: override.hair_index,
      skin_url: override.skin_url,
      shirt_url: override.shirt_url,
      pants_url: override.pants_url,
      eye_url: override.eye_url,
      mouth_url: override.mouth_url,
      hair_url: override.hair_url,
    };
    const updatedCharacters = scene.characters.map((char, index) =>
      index === resolvedIndex ? updatedCharacter : char
    );
    return { ...scene, characters: updatedCharacters };
  }

  async function handleChoiceClick(choice, minigameResult = null) {
    if (!choice.nextNodeId) return;

    // Sauvegarder la progression
    try {
      setProgressLoading(true);
      const nextNode = storyFlow?.nodes?.find(n => n.id === choice.nextNodeId);
      const isEndNode = nextNode?.isEndNode || (!nextNode?.choices || nextNode.choices.length === 0);

      const body = {
        currentNodeId: choice.nextNodeId,
        choiceMade: {
          label: choice.label,
          targetNodeId: choice.nextNodeId
        },
        isEndNode
      };

      // Ajouter sceneId ou minigameId selon le type de nœud actuel
      if (currentNode?.sceneId) {
        body.sceneId = currentNode.sceneId;
      }
      if (currentNode?.minigameId) {
        body.minigameId = currentNode.minigameId;

        // Si c'est un mini-jeu, ajouter le résultat
        if (minigameResult) {
          body.minigameResult = {
            success: minigameResult.success
          };
        } else {
          // Détecter le succès/échec depuis le label du choix
          body.minigameResult = {
            success: choice.label === 'Succès'
          };
        }
      }

      const res = await fetch(`/api/reading-progress/${bookId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (res.ok) {
        const data = await res.json();
        setProgress(data.progress);
      } else {
        message.error('Erreur lors de la sauvegarde de votre progression');
      }
    } catch (err) {
      console.error('Erreur sauvegarde progression:', err);
      message.error('Erreur lors de la sauvegarde de votre progression');
    } finally {
      setProgressLoading(false);
    }

    setCurrentNodeId(choice.nextNodeId);
  }

  function startStoryFromBeginning() {
    const startNode = storyFlow?.nodes?.find(n => n.id === 'start');
    if (startNode?.choices && startNode.choices.length > 0) {
      setCurrentNodeId(startNode.choices[0].nextNodeId);
    }
  }

  function handleStartRequest() {
    if (!characterChoiceMade) {
      setCharacterChoiceOpen(true);
      return;
    }
    setHasStartedReading(true);
  }

  async function handleConfirmCharacterChoice() {
    if (characterChoiceMode === "author") {
      setMainCharacterOverride(null);
    } else {
      const selected = userCharacters.find((char) => char.id === selectedUserCharacterId);
      if (!selected) return;
      setMainCharacterOverride(selected);
    }

    setCharacterChoiceMade(true);
    setCharacterChoiceOpen(false);
    setHasStartedReading(true);

    // Créer la progression si elle n'existe pas déjà
    if (!progress) {
      try {
        const res = await fetch(`/api/reading-progress/${bookId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ currentNodeId: 'start' })
        });

        if (res.ok) {
          const data = await res.json();
          setProgress(data.progress);
        }
      } catch (err) {
        console.error('Erreur création progression:', err);
      }
    }
  }

  async function restartStory() {
    // Réinitialiser la progression dans la base de données
    try {
      const res = await fetch(`/api/reading-progress/${bookId}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        setProgress(null);
      }
    } catch (err) {
      console.error('Erreur réinitialisation progression:', err);
    }

    // Réinitialiser l'état local
    setCurrentNodeId('start');
    setHasStartedReading(false);
    setCharacterChoiceMade(false);
    setMainCharacterOverride(null);
    setSelectedUserCharacterId(null);
    setCharacterChoiceMode("author");
  }

  if (loading) {
    return (
      <div style={{ padding: 24, display: "flex", justifyContent: "center" }}>
        <Spin />
      </div>
    );
  }

  if (!book) {
    return (
      <div style={{ padding: 24 }}>
        <Title level={3} style={{ color: "white" }}>
          Livre introuvable
        </Title>
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Card
            style={{ borderRadius: 14, background: colors.third }}
            cover={
              <div style={{ position: "relative", aspectRatio: "790 / 1024", width: "100%" }}>
                <Image
                  src={book.coverurl}
                  alt={book.title}
                  fill
                  unoptimized
                  style={{ objectFit: "cover", borderTopLeftRadius: 14, borderTopRightRadius: 14 }}
                />
              </div>
            }
          >
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
              <Title level={4} style={{ margin: 0, color: "white" }}>
                {book.title}
              </Title>
              <Tag color="gold" style={{ alignSelf: "flex-start" }}>
                {book.genre}
              </Tag>
              <Paragraph style={{ color: "rgba(255,255,255,0.8)" }}>{book.summary}</Paragraph>

              {progress && progress.progress_data && (
                <div style={{
                  padding: 12,
                  background: 'rgba(255,255,255,0.1)',
                  borderRadius: 8,
                  marginBottom: 12
                }}>
                  <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 12 }}>
                    Progression : {progress.progress_data.stats?.choicesMade || 0} choix
                    {progress.progress_data.stats?.minigamesPlayed > 0 &&
                      ` • ${progress.progress_data.stats.minigamesSucceeded}/${progress.progress_data.stats.minigamesPlayed} mini-jeux réussis`
                    }
                  </Text>
                </div>
              )}

              {currentNodeId !== 'start' && (
                <Button onClick={restartStory} style={{ backgroundColor: colors.error, color: "white" }} block danger>
                  Recommencer l'histoire
                </Button>
              )}
            </Space>
          </Card>
        </Col>

        <Col xs={24} md={16}>
          <Card
            style={{ borderRadius: 14, background: colors.background.light }}
            title={
              <Space>
                {isMinigame
                  ? currentMinigame?.name || currentNode?.label || 'Mini-jeu'
                  : currentScene?.title || "Lecture interactive"}
                {progressLoading && (
                  <Tag icon={<SaveOutlined spin />} color="processing">
                    Sauvegarde...
                  </Tag>
                )}
              </Space>
            }
          >
            {!storyFlow ? (
              <Text type="secondary">Aucun flux narratif configuré pour ce livre.</Text>
            ) : isMinigame ? (
              // Utiliser le MinigamePlayer pour les vrais jeux
              <MinigamePlayer
                minigame={currentMinigame}
                choices={choices}
                onChoiceClick={handleChoiceClick}
              />
            ) : currentNodeId === "start" && !hasStartedReading ? (
              <Space direction="vertical" align="center" style={{ width: '100%', padding: 40 }}>
                {progress ? (
                  <>
                    <Text type="secondary">Vous avez déjà commencé cette histoire</Text>
                    <Button type="primary" size="large" onClick={handleStartRequest}>
                      Reprendre la lecture
                    </Button>
                  </>
                ) : (
                  <>
                    <Text type="secondary">Cliquez sur "Commencer l'histoire" pour débuter la lecture</Text>
                    <Button type="primary" size="large" onClick={handleStartRequest}>
                      Commencer l'histoire
                    </Button>
                  </>
                )}
              </Space>
            ) : (
              <SceneReader
                scene={applyMainCharacterOverride(currentScene, mainCharacterOverride)}
                choices={choices}
                onChoiceClick={handleChoiceClick}
              />
            )}
          </Card>
        </Col>
      </Row>
      <Modal
        title="Choisir votre personnage"
        open={characterChoiceOpen}
        onCancel={() => setCharacterChoiceOpen(false)}
        onOk={handleConfirmCharacterChoice}
        okText="Commencer"
        okButtonProps={{
          disabled: characterChoiceMode === "user" && !selectedUserCharacterId,
        }}
      >
        <Space direction="vertical" style={{ width: "100%" }} size="middle">
          <Text type="secondary">
            Voulez-vous utiliser un personnage que vous avez cree ou ceux de l'auteur ?
          </Text>
          <Radio.Group
            value={characterChoiceMode}
            onChange={(e) => setCharacterChoiceMode(e.target.value)}
          >
            <Space direction="vertical">
              <Radio value="author">Utiliser les personnages de l'auteur</Radio>
              <Radio value="user" disabled={charactersLoadFailed || userCharacters.length === 0}>
                Utiliser un de mes personnages
              </Radio>
            </Space>
          </Radio.Group>
          {(charactersLoadFailed || userCharacters.length === 0) && (
            <Text type="secondary">
              Aucun personnage disponible pour votre compte.
            </Text>
          )}
          {characterChoiceMode === "user" && (
            <Select
              placeholder="Choisir un personnage"
              style={{ width: "100%" }}
              value={selectedUserCharacterId || undefined}
              onChange={(value) => setSelectedUserCharacterId(value)}
              options={userCharacters.map((char) => ({
                label: char.name,
                value: char.id,
              }))}
            />
          )}
        </Space>
      </Modal>
    </div>
  );
}

function SceneReader({ scene, choices, onChoiceClick }) {
  return (
    <div
      style={{
        borderRadius: 12,
        overflow: "hidden",
        border: "1px solid rgba(0,0,0,0.06)",
      }}
    >
      {/* Affichage de la scène avec background et personnages */}
      <div
        style={{
          position: "relative",
          height: 300,
          backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.25), rgba(0,0,0,0.5)), url(${scene.background})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {Array.isArray(scene.characters) &&
          scene.characters.map((char) => (
            <div
              key={char.id}
              style={{
                position: "absolute",
                bottom: 0,
                left: `${char.x}%`,
                transform: "translateX(-50%)",
                width: 120,
                height: 170,
              }}
            >
              {char.src ? (
                <Image
                  src={char.src}
                  alt={char.name}
                  fill
                  unoptimized
                  style={{ objectFit: "contain" }}
                />
              ) : (
                <div
                  className="character-display"
                  style={{
                    width: "100%",
                    height: "100%",
                    margin: 0,
                    transform: char.isFlipped ? "scaleX(-1)" : "none",
                  }}
                >
                  {CHARACTER_ELEMENTS.map((partKey) => {
                    const partUrl = getPartUrl(partKey, char);
                    if (!partUrl) return null;
                    return (
                      <img
                        key={partKey}
                        src={partUrl}
                        alt={partKey}
                        className={`part-layer ${partKey}`}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          ))}
      </div>

      {/* Contenu de la scène */}
      <div style={{ padding: 24, background: "white" }}>
        <Title level={4} style={{ marginBottom: 16 }}>
          {scene.title}
        </Title>
        <div
          style={{
            color: "rgba(0,0,0,0.85)",
            marginBottom: 24,
            lineHeight: 1.8,
            fontSize: 16
          }}
          dangerouslySetInnerHTML={{ __html: scene.content_html || "" }}
        />

        {/* Boutons de choix */}
        {choices.length > 0 && (
          <div style={{
            borderTop: '2px solid #f0f0f0',
            paddingTop: 24,
            marginTop: 24
          }}>
            <Title level={5} style={{ marginBottom: 16, color: '#666' }}>
              Que faites-vous ?
            </Title>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              {choices.map((choice, index) => (
                <Button
                  key={index}
                  type="primary"
                  size="large"
                  block
                  onClick={() => onChoiceClick(choice)}
                  style={{
                    height: 'auto',
                    padding: '16px 24px',
                    fontSize: 16,
                    textAlign: 'left',
                    whiteSpace: 'normal',
                  }}
                >
                  {choice.label}
                </Button>
              ))}
            </Space>
          </div>
        )}

        {/* Message de fin si aucun choix disponible */}
        {choices.length === 0 && (
          <div style={{
            borderTop: '2px solid #f0f0f0',
            paddingTop: 24,
            marginTop: 24,
            textAlign: 'center'
          }}>
            <Title level={5} style={{ color: '#999' }}>
              Fin de cette branche de l'histoire
            </Title>
          </div>
        )}
      </div>
    </div>
  );
}
