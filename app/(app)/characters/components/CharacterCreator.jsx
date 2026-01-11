"use client";

import React, { useState, useEffect } from 'react';
import { characterParts as initialCharacterParts } from '../../../data/characterParts';
import PartSelector from './PartSelector';
import { useSearchParams } from 'next/navigation';
import { message, Popconfirm, Button } from 'antd';
import { UploadOutlined, DeleteOutlined } from '@ant-design/icons';

const CHARACTER_ELEMENTS = ['skin', 'hairs', 'eyes', 'mouth', 'shirts', 'pants'];

const DISPLAY_NAMES = {
  skin: "PEAUX",
  pants: "PANTALONS",
  shirts: "T-SHIRTS",
  eyes: "YEUX",
  mouth: "BOUCHES",
  hairs: "CHEVEUX",
};

function CharacterCreator() {
  const [characterName, setCharacterName] = useState("");
  const [selectedIndices, setSelectedIndices] = useState({
    skin: 0,
    pants: 0,
    shirts: 0,
    eyes: 0,
    mouth: 0,
    hairs: 0,
  });
  const [savedCharacters, setSavedCharacters] = useState([]);
  const [selectedCharacterId, setSelectedCharacterId] = useState(null);
  const searchParams = useSearchParams();

  const [customParts, setCustomParts] = useState({
    skin: [],
    pants: [],
    shirts: [],
    eyes: [],
    mouth: [],
    hairs: [],
  });

  const combinedCharacterParts = {};
  CHARACTER_ELEMENTS.forEach((partKey) => {
    const uniqueCustom = [...new Set(customParts[partKey] || [])];
    combinedCharacterParts[partKey] = [
      ...(initialCharacterParts[partKey] || []),
      ...uniqueCustom,
    ];
  });

  const updateCustomParts = (updater) => {
    setCustomParts((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem("cipe_customParts", JSON.stringify(next));
        } catch {
          // ignore quota / JSON errors
        }
      }
      return next;
    });
  };

  // Charger les customParts depuis le localStorage au premier rendu
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem("cipe_customParts");
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        setCustomParts((prev) => ({
          skin: [...new Set([...(prev.skin || []), ...(parsed.skin || [])])],
          pants: [...new Set([...(prev.pants || []), ...(parsed.pants || [])])],
          shirts: [...new Set([...(prev.shirts || []), ...(parsed.shirts || [])])],
          eyes: [...new Set([...(prev.eyes || []), ...(parsed.eyes || [])])],
          mouth: [...new Set([...(prev.mouth || []), ...(parsed.mouth || [])])],
          hairs: [...new Set([...(prev.hairs || []), ...(parsed.hairs || [])])],
        }));
      }
    } catch {
      // ignore parse errors
    }
  }, []);

  const fetchCharacters = async () => {
    try {
      const res = await fetch('/api/characters');
      if (res.ok) {
        const data = await res.json();
        setSavedCharacters(data);

        const allCustomParts = {
          skin: [],
          pants: [],
          shirts: [],
          eyes: [],
          mouth: [],
          hairs: [],
        };
        data.forEach((char) => {
          CHARACTER_ELEMENTS.forEach((partKey) => {
            const urlKey =
              partKey === 'skin'
                ? 'skin_url'
                : partKey === 'pants'
                ? 'pants_url'
                : partKey === 'shirts'
                ? 'shirt_url'
                : partKey === 'eyes'
                ? 'eye_url'
                : partKey === 'mouth'
                ? 'mouth_url'
                : partKey === 'hairs'
                ? 'hair_url'
                : `${partKey}_url`;
            if (char[urlKey] && !allCustomParts[partKey].includes(char[urlKey])) {
              allCustomParts[partKey].push(char[urlKey]);
            }
          });
        });

        // Fusionner les nouvelles URLs avec celles déjà connues
        updateCustomParts((prev) => ({
          skin: [...new Set([...(prev.skin || []), ...allCustomParts.skin])],
          pants: [...new Set([...(prev.pants || []), ...allCustomParts.pants])],
          shirts: [...new Set([...(prev.shirts || []), ...allCustomParts.shirts])],
          eyes: [...new Set([...(prev.eyes || []), ...allCustomParts.eyes])],
          mouth: [...new Set([...(prev.mouth || []), ...allCustomParts.mouth])],
          hairs: [...new Set([...(prev.hairs || []), ...allCustomParts.hairs])],
        }));
      } else {
        console.error("Erreur lors du chargement des personnages:", await res.json());
      }
    } catch (error) {
      console.error("Erreur réseau lors du chargement des personnages:", error);
    }
  };

  useEffect(() => {
    const id = searchParams.get('id');
    const name = searchParams.get('name');

    if (id && name) {
      setCharacterName(name);
      setSelectedCharacterId(id);
      message.info(`Modification du personnage : ${name}`);
      handleLoadCharacter(id);
    } else {
      fetchCharacters();
    }
  }, [searchParams]);

  const changePart = (partKey, direction) => {
    const currentList = combinedCharacterParts[partKey];
    if (!currentList || currentList.length === 0) return;

    const currentIndex = selectedIndices[partKey];
    const totalCount = currentList.length;

    let newIndex = currentIndex + direction;

    if (newIndex >= totalCount) {
      newIndex = 0;
    } else if (newIndex < 0) {
      newIndex = totalCount - 1;
    }

    setSelectedIndices((prevIndices) => ({
      ...prevIndices,
      [partKey]: newIndex,
    }));
  };

  const getSelectedPartUrl = (partKey) => {
    const list = combinedCharacterParts[partKey];
    if (!list || list.length === 0) {
      return '';
    }
    const index = selectedIndices[partKey];
    return list[index];
  };

  const handleUploadPart = async (partKey, event) => {
    const file = event.target.files[0];
    if (!file) {
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('partKey', partKey);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        message.success('Fichier uploadé avec succès !');
        updateCustomParts((prevCustomParts) => {
          const newCustomUrls = [
            ...new Set([...(prevCustomParts[partKey] || []), data.imageUrl]),
          ];
          const newCustomPartsState = {
            ...prevCustomParts,
            [partKey]: newCustomUrls,
          };

          const currentCombined = [
            ...(initialCharacterParts[partKey] || []),
            ...newCustomUrls,
          ];
          const newIndexInCombined = currentCombined.indexOf(data.imageUrl);

          setSelectedIndices((prevIndices) => ({
            ...prevIndices,
            [partKey]: newIndexInCombined,
          }));

          return newCustomPartsState;
        });
      } else {
        const errorData = await res.json();
        message.error(`Erreur lors de l'upload: ${errorData.message}`);
      }
    } catch (error) {
      console.error("Erreur réseau lors de l'upload:", error);
      message.error("Erreur réseau lors de l'upload.");
    }
  };

  const handleDeletePart = async (partKey, imageUrl) => {
    if (!imageUrl || !partKey) return;

    try {
      const res = await fetch('/api/upload', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl, partKey }),
      });

      if (res.ok) {
        message.success('Image supprimée avec succès !');
        updateCustomParts((prevCustomParts) => {
          const updatedCustomUrls = (prevCustomParts[partKey] || []).filter(
            (url) => url !== imageUrl
          );
          return { ...prevCustomParts, [partKey]: updatedCustomUrls };
        });

        fetchCharacters();
        setSelectedIndices((prevIndices) => ({ ...prevIndices, [partKey]: 0 }));
      } else {
        const errorData = await res.json();
        message.error(`Erreur lors de la suppression: ${errorData.message}`);
      }
    } catch (error) {
      console.error("Erreur réseau lors de la suppression:", error);
      message.error("Erreur réseau lors de la suppression.");
    }
  };

  const handleSaveCharacter = async () => {
    const characterData = {
      name: characterName,
    };

    CHARACTER_ELEMENTS.forEach((partKey) => {
      const selectedUrl = getSelectedPartUrl(partKey);
      const initialList = initialCharacterParts[partKey] || [];
      const indexInInitial = initialList.indexOf(selectedUrl);

      if (partKey === 'skin') {
        characterData.skinIndex = indexInInitial !== -1 ? indexInInitial : 0;
        characterData.skinUrl = indexInInitial === -1 ? selectedUrl : null;
      } else if (partKey === 'pants') {
        characterData.pantsIndex = indexInInitial !== -1 ? indexInInitial : 0;
        characterData.pantsUrl = indexInInitial === -1 ? selectedUrl : null;
      } else if (partKey === 'shirts') {
        characterData.shirtIndex = indexInInitial !== -1 ? indexInInitial : 0;
        characterData.shirtUrl = indexInInitial === -1 ? selectedUrl : null;
      } else if (partKey === 'eyes') {
        characterData.eyeIndex = indexInInitial !== -1 ? indexInInitial : 0;
        characterData.eyeUrl = indexInInitial === -1 ? selectedUrl : null;
      } else if (partKey === 'mouth') {
        characterData.mouthIndex = indexInInitial !== -1 ? indexInInitial : 0;
        characterData.mouthUrl = indexInInitial === -1 ? selectedUrl : null;
      } else if (partKey === 'hairs') {
        characterData.hairIndex = indexInInitial !== -1 ? indexInInitial : 0;
        characterData.hairUrl = indexInInitial === -1 ? selectedUrl : null;
      } else {
        const backendIndexKey = partKey + 'Index';
        const backendUrlKey = partKey + 'Url';
        characterData[backendIndexKey] =
          indexInInitial !== -1 ? indexInInitial : 0;
        characterData[backendUrlKey] =
          indexInInitial === -1 ? selectedUrl : null;
      }
    });

    let res;
    if (selectedCharacterId) {
      res = await fetch(`/api/characters/${selectedCharacterId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(characterData),
      });
    } else {
      res = await fetch('/api/characters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(characterData),
      });
    }

    if (res.ok) {
      alert("Personnage sauvegardé avec succès!");
      setCharacterName("");
      setSelectedCharacterId(null);
      // Ne pas réinitialiser customParts : les assets uploadés restent disponibles
      fetchCharacters();
    } else {
      console.error("Erreur lors de la sauvegarde:", await res.json());
      alert("Erreur lors de la sauvegarde du personnage.");
    }
  };

  const handleLoadCharacter = async (characterId) => {
    try {
      const res = await fetch(`/api/characters/${characterId}`);
      if (res.ok) {
        const character = await res.json();
        setCharacterName(character.name);

        const newCustomParts = {
          skin: [],
          pants: [],
          shirts: [],
          eyes: [],
          mouth: [],
          hairs: [],
        };
        const newSelectedIndices = {};

        CHARACTER_ELEMENTS.forEach((partKey) => {
          let backendIndexKey;
          let backendUrlKey;

          if (partKey === 'skin') {
            backendIndexKey = 'skin_index';
            backendUrlKey = 'skin_url';
          } else if (partKey === 'pants') {
            backendIndexKey = 'pants_index';
            backendUrlKey = 'pants_url';
          } else if (partKey === 'shirts') {
            backendIndexKey = 'shirt_index';
            backendUrlKey = 'shirt_url';
          } else if (partKey === 'eyes') {
            backendIndexKey = 'eye_index';
            backendUrlKey = 'eye_url';
          } else if (partKey === 'mouth') {
            backendIndexKey = 'mouth_index';
            backendUrlKey = 'mouth_url';
          } else if (partKey === 'hairs') {
            backendIndexKey = 'hair_index';
            backendUrlKey = 'hair_url';
          } else {
            backendIndexKey = `${partKey}_index`;
            backendUrlKey = `${partKey}_url`;
          }

          const initialList = initialCharacterParts[partKey] || [];

          if (character[backendUrlKey]) {
            const customUrl = character[backendUrlKey];
            if (!newCustomParts[partKey].includes(customUrl)) {
              newCustomParts[partKey].push(customUrl);
            }
            const combinedListAfterCustom = [...initialList, customUrl];
            newSelectedIndices[partKey] =
              combinedListAfterCustom.indexOf(customUrl);
          } else {
            newSelectedIndices[partKey] = character[backendIndexKey];
          }
        });

        updateCustomParts((prev) => ({
          skin: [...new Set([...(prev.skin || []), ...newCustomParts.skin])],
          pants: [...new Set([...(prev.pants || []), ...newCustomParts.pants])],
          shirts: [...new Set([...(prev.shirts || []), ...newCustomParts.shirts])],
          eyes: [...new Set([...(prev.eyes || []), ...newCustomParts.eyes])],
          mouth: [...new Set([...(prev.mouth || []), ...newCustomParts.mouth])],
          hairs: [...new Set([...(prev.hairs || []), ...newCustomParts.hairs])],
        }));
        setSelectedIndices(newSelectedIndices);
        setSelectedCharacterId(character.id);
        message.info(`Personnage chargé : ${character.name}`);
      } else {
        const errorData = await res.json().catch(() => ({}));
        console.error("Erreur lors du chargement du personnage:", errorData);
      }
    } catch (error) {
      console.error("Erreur réseau lors du chargement du personnage:", error);
    }
  };

  const handleNewCharacter = () => {
    setCharacterName("");
    setSelectedIndices({
      skin: 0,
      pants: 0,
      shirts: 0,
      eyes: 0,
      mouth: 0,
      hairs: 0,
    });
    setSelectedCharacterId(null);
  };

  return (
    <div className="creator-container">
      <h1>Mon Créateur de Personnage 🎨</h1>

      <div className="name-input-section">
        <input
          type="text"
          placeholder="Nom du personnage"
          value={characterName}
          onChange={(e) => setCharacterName(e.target.value)}
        />
        <button onClick={handleSaveCharacter}>Sauvegarder</button>
        <button onClick={handleNewCharacter}>Nouveau</button>
      </div>

      <div className="character-selection">
        <label htmlFor="saved-characters">Charger un personnage existant :</label>
        <select
          id="saved-characters"
          onChange={(e) => handleLoadCharacter(e.target.value)}
          value={selectedCharacterId || ""}
        >
          <option value="" disabled>
            Sélectionner un personnage
          </option>
          {savedCharacters.map((char) => (
            <option key={char.id} value={char.id}>
              {char.name}
            </option>
          ))}
        </select>
      </div>

      <div className="character-display">
        {CHARACTER_ELEMENTS.map((partKey) => (
          <img
            key={partKey}
            src={getSelectedPartUrl(partKey)}
            alt={partKey}
            className={`part-layer ${partKey}`}
          />
        ))}
      </div>

      <div className="controls">
        {CHARACTER_ELEMENTS.map((partKey) => {
          const selectedUrl = getSelectedPartUrl(partKey);
          const isCustomPartSelected = (customParts[partKey] || []).includes(
            selectedUrl
          );

          return (
            <div key={partKey} className="part-control-group">
              <PartSelector
                partKey={DISPLAY_NAMES[partKey]}
                onPrev={() => changePart(partKey, -1)}
                onNext={() => changePart(partKey, 1)}
                currentIndex={selectedIndices[partKey] + 1}
                totalCount={
                  combinedCharacterParts[partKey]
                    ? combinedCharacterParts[partKey].length
                    : 0
                }
              />
              <label htmlFor={`upload-${partKey}`} className="upload-button">
                <UploadOutlined style={{ fontSize: '20px' }} />
                <input
                  id={`upload-${partKey}`}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleUploadPart(partKey, e)}
                  style={{ display: 'none' }}
                />
              </label>
              {isCustomPartSelected && (
                <Popconfirm
                  title="Êtes-vous sûr de vouloir supprimer cette image ?"
                  onConfirm={() => handleDeletePart(partKey, selectedUrl)}
                  okText="Oui"
                  cancelText="Non"
                >
                  <Button
                    icon={<DeleteOutlined style={{ fontSize: '20px' }} />}
                    danger
                    type="text"
                    style={{ marginLeft: '8px', color: 'red' }}
                  />
                </Popconfirm>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default CharacterCreator;