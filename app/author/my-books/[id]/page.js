// app/author/my-books/[id]/page.js
"use client";

import { useEffect, useState } from "react";
import { Card, Col, Row, Space, Spin, Tag, Typography, Button } from "antd";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { colors } from "@/styles/colors";
import { ArrowLeftOutlined } from "@ant-design/icons";
import MinigamePlayer from "@/games/MinigamePlayer";
import { characterParts } from "@/data/characterParts";

const { Title, Text, Paragraph } = Typography;

const CHARACTER_ELEMENTS = ["skin", "hairs", "eyes", "mouth", "shirts", "pants"];

function getPartUrl(partKey, character) {
  const list = characterParts[partKey];
  if (!list || list.length === 0) return "";

  let backendIndexKey;
  let backendUrlKey;

  if (partKey === "skin") {
    backendIndexKey = "skin_index";
    backendUrlKey = "skin_url";
  } else if (partKey === "pants") {
    backendIndexKey = "pants_index";
    backendUrlKey = "pants_url";
  } else if (partKey === "shirts") {
    backendIndexKey = "shirt_index";
    backendUrlKey = "shirt_url";
  } else if (partKey === "eyes") {
    backendIndexKey = "eye_index";
    backendUrlKey = "eye_url";
  } else if (partKey === "mouth") {
    backendIndexKey = "mouth_index";
    backendUrlKey = "mouth_url";
  } else if (partKey === "hairs") {
    backendIndexKey = "hair_index";
    backendUrlKey = "hair_url";
  } else {
    backendIndexKey = `${partKey}_index`;
    backendUrlKey = `${partKey}_url`;
  }

  if (character?.[backendUrlKey]) return character[backendUrlKey];
  const index = character?.[backendIndexKey];
  if (index === undefined || index === null || index < 0 || index >= list.length) return "";
  return list[index];
}

export default function AuthorBookPreviewPage() {
  const params = useParams();
  const router = useRouter();
  const bookId = params?.id;
  const [book, setBook] = useState(null);
  const [scenes, setScenes] = useState([]);
  const [minigames, setMinigames] = useState([]);
  const [storyFlow, setStoryFlow] = useState(null);
  const [currentNodeId, setCurrentNodeId] = useState('start');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [bookRes, scenesRes, minigamesRes, storyFlowRes] = await Promise.all([
          fetch(`/api/books/${bookId}`),
          fetch(`/api/scenes?bookId=${bookId}`),
          fetch('/api/minigames'),
          fetch(`/api/books/${bookId}/story-flow`),
        ]);

        if (!bookRes.ok) throw new Error("Livre introuvable");

        const bookData = await bookRes.json();
        const scenesData = scenesRes.ok ? await scenesRes.json() : [];
        const minigamesData = minigamesRes.ok ? await minigamesRes.json() : [];
        const storyFlowData = storyFlowRes.ok ? await storyFlowRes.json() : null;

        setBook(bookData);
        setScenes(scenesData);
        setMinigames(minigamesData);
        setStoryFlow(storyFlowData?.storyFlow || null);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (bookId) load();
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

  function handleChoiceClick(choice) {
    if (choice.nextNodeId) {
      setCurrentNodeId(choice.nextNodeId);
    }
  }

  function restartStory() {
    setCurrentNodeId('start');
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
      {/* Bouton retour */}
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => router.push('/author/my-books')}
        style={{ marginBottom: 16 }}
      >
        Retour à mes livres
      </Button>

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

              <Tag color="purple" style={{ marginTop: 8 }}>
                MODE PRÉVISUALISATION
              </Tag>

              {currentNodeId !== 'start' && (
                <Button onClick={restartStory} style={{ backgroundColor: colors.error, color: "white" }} block>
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
              isMinigame
                ? currentMinigame?.name || currentNode?.label || 'Mini-jeu'
                : currentScene?.title || "Prévisualisation de lecture"
            }
          >
            {!storyFlow ? (
              <Space direction="vertical" align="center" style={{ width: '100%', padding: 40 }}>
                <Text type="secondary">Aucun flux narratif configuré pour ce livre.</Text>
                <Text type="secondary">Veuillez créer un story flow dans l'éditeur de flux narratif.</Text>
              </Space>
            ) : isMinigame ? (
              // Utiliser le MinigamePlayer pour les vrais jeux
              <MinigamePlayer
                minigame={currentMinigame}
                choices={choices}
                onChoiceClick={handleChoiceClick}
              />
            ) : !currentScene ? (
              <Space direction="vertical" align="center" style={{ width: '100%', padding: 40 }}>
                <Text type="secondary">Cliquez sur "Commencer l'histoire" pour débuter la lecture</Text>
                <Button type="primary" size="large" onClick={() => {
                  const startNode = storyFlow.nodes.find(n => n.id === 'start');
                  if (startNode?.choices && startNode.choices.length > 0) {
                    setCurrentNodeId(startNode.choices[0].nextNodeId);
                  }
                }}>
                  Commencer l'histoire
                </Button>
              </Space>
            ) : (
              <SceneReader
                scene={currentScene}
                choices={choices}
                onChoiceClick={handleChoiceClick}
              />
            )}
          </Card>
        </Col>
      </Row>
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
