"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Col, Form, Row, message, Empty, Modal, Card, Space, Typography, Button } from "antd";

const { Text } = Typography;
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import SceneHeader from "./SceneHeader";
import ScenePreview from "./ScenePreview";
import BackgroundSelector from "./BackgroundSelector";
import CharactersPanel from "./CharactersPanel";
import EditorPanel from "./EditorPanel";
import { colors } from "@/styles/colors";
import { useCurrentUser } from "@/store/useCurrentUser";

const defaultPresetBackgrounds = [
  "/covers/cover_foret_murmures.jpg",
  "/covers/cover_neon_eclipse.jpg",
  "/covers/cover_mission_orion.jpg",
];

const baseCharacters = [
  { id: "hero", name: "Protagoniste", src: "", x: 18, isFlipped: false },
  { id: "ally", name: "Allié(e)", src: "", x: 62, isFlipped: false },
];

export default function EditionPageClient() {
  const defaultContent = "<p>Commencez à écrire votre scène ici...</p>";
  const { user } = useCurrentUser();
  const searchParams = useSearchParams();

  const [books, setBooks] = useState([]);
  const [bookLoading, setBookLoading] = useState(false);
  const [selectedBookId, setSelectedBookId] = useState(null);
  const [currentBookTitle, setCurrentBookTitle] = useState('');
  const [bookSelectModalOpen, setBookSelectModalOpen] = useState(false);
  const [scenes, setScenes] = useState([]);
  const [currentSceneId, setCurrentSceneId] = useState(null);
  const [availableBackgrounds, setAvailableBackgrounds] = useState(defaultPresetBackgrounds);
  const [background, setBackground] = useState(defaultPresetBackgrounds[0]);
  const [characters, setCharacters] = useState(baseCharacters);
  const [savedCharacters, setSavedCharacters] = useState([]);
  const [sceneTitle, setSceneTitle] = useState("Chapitre 1 - Rencontre");
  const [editorHtml, setEditorHtml] = useState(defaultContent);
  const [loadingScenes, setLoadingScenes] = useState(false);
  const [savingScene, setSavingScene] = useState(false);

  // Check if user has access
  if (user && user.role !== "author" && user.role !== "admin" && user.role !== "editor") {
    return (
      <div style={{ padding: 24, display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
        <Empty description="Cette page est réservée aux auteurs" />
      </div>
    );
  }

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({
        placeholder: "Commencez à écrire votre scène ici...",
      }),
    ],
    content: editorHtml,
    onUpdate: ({ editor }) => setEditorHtml(editor.getHTML()),
    immediatelyRender: false,
  });

  useEffect(() => {
    async function loadBooks() {
      try {
        setBookLoading(true);
        let data = [];
        if (user?.role === "editor") {
          const collectionsRes = await fetch("/api/collections", { cache: "no-store" });
          if (!collectionsRes.ok) throw new Error("Erreur de chargement des collections");
          const collections = await collectionsRes.json();
          const uniqueBookIds = [...new Set(collections.map((c) => c.id_book).filter(Boolean))];
          const booksResponses = await Promise.all(
            uniqueBookIds.map((bookId) => fetch(`/api/books/${bookId}`, { cache: "no-store" }))
          );
          const booksData = await Promise.all(
            booksResponses
              .filter((res) => res.ok)
              .map((res) => res.json())
          );
          data = booksData;
        } else {
          const res = await fetch("/api/authors/me/books", { cache: "no-store" });
          if (!res.ok) throw new Error("Erreur de chargement des livres");
          data = await res.json();
        }
        setBooks(data);

        // Vérifier si un bookId est dans l'URL
        const urlBookId = searchParams.get('bookId');
        if (urlBookId) {
          const id = parseInt(urlBookId);
          const book = data.find(b => b.id === id);
          if (book) {
            setSelectedBookId(id);
            setCurrentBookTitle(book.title);
          }
        } else if (data.length > 0) {
          // Afficher le modal de sélection si pas de bookId dans l'URL
          setBookSelectModalOpen(true);
        }
      } catch (err) {
        console.error(err);
        message.error("Impossible de charger les livres");
      } finally {
        setBookLoading(false);
      }
    }
    loadBooks();
  }, [searchParams]);

  useEffect(() => {
    async function loadCharacters() {
      try {
        const res = await fetch("/api/characters", { cache: "no-store" });
        if (!res.ok) throw new Error("Erreur lors du chargement des personnages");
        const data = await res.json();
        setSavedCharacters(data);
      } catch (err) {
        console.error(err);
        message.error("Impossible de charger les personnages");
      }
    }
    if (user) {
      loadCharacters();
    }
  }, [user]);

  useEffect(() => {
    async function loadScenes() {
      if (!selectedBookId) return;
      try {
        setLoadingScenes(true);
        const res = await fetch(`/api/scenes?bookId=${selectedBookId}`, { cache: "no-store" });
        if (!res.ok) throw new Error("Erreur lors du chargement des scènes");
        const data = await res.json();
        setScenes(data);
        if (data.length > 0) {
          setCurrentSceneId(data[0].id);
          applySceneToUI(data[0]);
        } else {
          setCurrentSceneId(null);
          setAvailableBackgrounds(defaultPresetBackgrounds);
          resetSceneUI();
        }
      } catch (err) {
        console.error(err);
        message.error("Impossible de charger les scènes");
      } finally {
        setLoadingScenes(false);
      }
    }
    loadScenes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBookId]);

  useEffect(() => {
    const scene = scenes.find((s) => s.id === currentSceneId);
    if (!scene || !editor) return;
    const needsSync =
      scene.title !== sceneTitle ||
      scene.background !== background ||
      (scene.content_html || scene.content) !== editorHtml ||
      JSON.stringify(scene.characters) !== JSON.stringify(characters);
    if (!needsSync) return;
    applySceneToUI(scene);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSceneId, scenes, editor]);

  function applySceneToUI(scene) {
    if (!scene) return;
    setSceneTitle(scene.title);
    addBackgroundOption(scene.background);
    setBackground(scene.background);
    setCharacters((scene.characters || []).map((char) => ({
      ...char,
      isFlipped: char.isFlipped || false,
    })));
    const content = scene.content_html || scene.content || defaultContent;
    setEditorHtml(content);
    editor?.commands.setContent(content);
  }

  function resetSceneUI() {
    setSceneTitle("Chapitre 1 - Rencontre");
    setBackground(defaultPresetBackgrounds[0]);
    setCharacters(baseCharacters);
    setEditorHtml(defaultContent);
    editor?.commands.setContent(defaultContent);
  }

  function addBackgroundOption(url) {
    if (!url) return;
    setAvailableBackgrounds((prev) => (prev.includes(url) ? prev : [...prev, url]));
  }

  function handleBackgroundUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setBackground(url);
    addBackgroundOption(url);
  }

  function handleCharacterUpload(id, file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCharacters((prev) =>
      prev.map((char) => (char.id === id ? { ...char, src: url } : char))
    );
  }

  function handleSelectCharacter(slotId, characterId) {
    if (!characterId) {
      setCharacters((prev) =>
        prev.map((char) =>
          char.id === slotId
            ? {
                ...char,
                characterId: undefined,
                name: "Personnage",
                src: "",
                skin_index: undefined,
                shirt_index: undefined,
                pants_index: undefined,
                eye_index: undefined,
                mouth_index: undefined,
                hair_index: undefined,
                skin_url: undefined,
                shirt_url: undefined,
                pants_url: undefined,
                eye_url: undefined,
                mouth_url: undefined,
                hair_url: undefined,
              }
            : char
        )
      );
      return;
    }
    const selected = savedCharacters.find((c) => c.id === characterId);
    if (!selected) return;
    setCharacters((prev) =>
      prev.map((char) =>
        char.id === slotId
          ? {
              ...char,
              characterId: selected.id,
              name: selected.name,
              src: null,
              skin_index: selected.skin_index,
              shirt_index: selected.shirt_index,
              pants_index: selected.pants_index,
              eye_index: selected.eye_index,
              mouth_index: selected.mouth_index,
              hair_index: selected.hair_index,
              skin_url: selected.skin_url,
              shirt_url: selected.shirt_url,
              pants_url: selected.pants_url,
              eye_url: selected.eye_url,
              mouth_url: selected.mouth_url,
              hair_url: selected.hair_url,
            }
          : char
      )
    );
  }

  function handleAddCharacter() {
    setCharacters((prev) => {
      if (prev.length >= 4) return prev;
      const nextIndex = prev.length + 1;
      return [
        ...prev,
        {
          id: `slot-${Date.now()}`,
          name: `Personnage ${nextIndex}`,
          src: "",
          x: 50,
          isFlipped: false,
        },
      ];
    });
  }

  function handleRemoveCharacter(id) {
    setCharacters((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((char) => char.id !== id);
    });
  }

  function updateCharacterPosition(id, value) {
    setCharacters((prev) =>
      prev.map((char) => (char.id === id ? { ...char, x: value } : char))
    );
  }

  function toggleCharacterFlip(id) {
    setCharacters((prev) =>
      prev.map((char) =>
        char.id === id ? { ...char, isFlipped: !char.isFlipped } : char
      )
    );
  }

  function handleSaveScene() {
    if (!currentSceneId) return;
    const payload = {
      id: currentSceneId,
      title: sceneTitle,
      background,
      contentHtml: editorHtml,
      characters,
      isStart: false,
    };
    setSavingScene(true);
    fetch("/api/scenes", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Erreur de sauvegarde");
        const updated = await res.json();
        setScenes((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        message.success("Scène sauvegardée");
      })
      .catch(() => message.error("Impossible de sauvegarder la scène"))
      .finally(() => setSavingScene(false));
  }

  async function handleNewScene(silent = false, bookIdOverride) {
    const targetBookId = bookIdOverride ?? selectedBookId;
    if (!targetBookId) {
      if (!silent) message.warning("Choisissez un livre avant de créer une scène");
      return;
    }
    try {
      const res = await fetch("/api/scenes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId: targetBookId,
          title: "Nouvelle scène",
          background: defaultPresetBackgrounds[0],
          contentHtml: defaultContent,
          characters: baseCharacters,
          isStart: scenes.length === 0,
        }),
      });
      if (!res.ok) throw new Error("Erreur création scène");
      const created = await res.json();
      setScenes((prev) => [...prev, created]);
      setCurrentSceneId(created.id);
      applySceneToUI(created);
      if (!silent) message.success("Nouvelle scène créée");
    } catch (err) {
      console.error(err);
      if (!silent) message.error("Impossible de créer la scène");
    }
  }

  function handleBookSelect(bookId) {
    const book = books.find(b => b.id === bookId);
    if (book) {
      setSelectedBookId(bookId);
      setCurrentBookTitle(book.title);
      setBookSelectModalOpen(false);
    }
  }

  return (
    <div style={{ padding: 24, background: colors.primary }}>
      <SceneHeader
        currentBookTitle={currentBookTitle}
        onOpenBookSelector={() => setBookSelectModalOpen(true)}
        scenes={scenes}
        currentSceneId={currentSceneId}
        onSceneChange={(value) => setCurrentSceneId(value)}
        onNewScene={() => handleNewScene()}
        onSaveScene={handleSaveScene}
        savingScene={savingScene}
        sceneLoading={loadingScenes}
      />

      {currentSceneId ? (
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={16}>
            <ScenePreview background={background} sceneTitle={sceneTitle} characters={characters} />
          </Col>

          <Col xs={24} lg={8}>
            <BackgroundSelector
              sceneTitle={sceneTitle}
              onTitleChange={(e) => setSceneTitle(e.target.value)}
              background={background}
              presets={availableBackgrounds}
              onSelectBackground={(bg) => setBackground(bg)}
              onUpload={handleBackgroundUpload}
            />
            <CharactersPanel
              characters={characters}
              savedCharacters={savedCharacters}
              onSelectCharacter={handleSelectCharacter}
              onPositionChange={updateCharacterPosition}
              onFlipCharacter={toggleCharacterFlip}
              onAddCharacter={handleAddCharacter}
              onRemoveCharacter={handleRemoveCharacter}
              canAddCharacter={characters.length < 4}
              canRemoveCharacter={characters.length > 1}
            />
          </Col>
        </Row>
      ) : (
        <Card
          style={{
            borderRadius: 12,
            border: "1px dashed rgba(0,0,0,0.2)",
          }}
        >
          <Text type="secondary">
            Créez une première scène pour afficher l'aperçu et commencer à éditer.
          </Text>
        </Card>
      )}

      {currentSceneId && <EditorPanel editor={editor} />}

      {/* Modal de sélection de livre */}
      <Modal
        title="Sélectionner un livre"
        open={bookSelectModalOpen}
        onCancel={() => {
          if (!selectedBookId) {
            message.warning('Veuillez sélectionner un livre pour continuer');
            return;
          }
          setBookSelectModalOpen(false);
        }}
        footer={null}
        width={500}
        closable={!!selectedBookId}
        maskClosable={!!selectedBookId}
      >
        <div style={{ marginTop: 16 }}>
          <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
            Choisissez le livre dont vous souhaitez éditer les scènes
          </Text>
          <Space direction="vertical" style={{ width: '100%' }} size="small">
            {books.map(book => (
              <Card
                key={book.id}
                hoverable
                onClick={() => handleBookSelect(book.id)}
                style={{
                  cursor: 'pointer',
                  borderColor: selectedBookId === book.id ? '#1890ff' : undefined,
                }}
              >
                <Space>
                  <div>
                    <Text strong>{book.title}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {book.genre}
                    </Text>
                  </div>
                </Space>
              </Card>
            ))}
          </Space>
          {books.length === 0 && (
            <div style={{ textAlign: 'center', padding: 24 }}>
              <Text type="secondary">Aucun livre disponible</Text>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}