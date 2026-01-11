"use client";

import React, { useState, useEffect } from 'react';
import { characterParts } from '../../../data/characterParts';
import { useRouter } from 'next/navigation';
import { Button, Card, Col, Row, message, Popconfirm } from 'antd';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';

const CHARACTER_ELEMENTS = ['skin', 'pants', 'shirts', 'eyes', 'mouth', 'hairs'];

export default function CharacterGallery() {
  const [characters, setCharacters] = useState([]);
  const router = useRouter();

  const fetchCharacters = async () => {
    try {
      const res = await fetch('/api/characters');
      if (res.ok) {
        const data = await res.json();
        setCharacters(data);
      } else {
        message.error("Erreur lors du chargement des personnages.");
      }
    } catch (error) {
      console.error("Erreur réseau lors du chargement des personnages:", error);
      message.error("Erreur réseau.");
    }
  };

  useEffect(() => {
    fetchCharacters();
  }, []);

  const getPartUrl = (partKey, index) => {
    const list = characterParts[partKey];
    if (!list || list.length === 0 || index === undefined || index === null || index < 0 || index >= list.length) {
      return '';
    }
    return list[index];
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/characters/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        message.success("Personnage supprimé avec succès.");
        fetchCharacters(); // Recharger la liste
      } else {
        message.error("Erreur lors de la suppression du personnage.");
      }
    } catch (error) {
      console.error("Erreur réseau lors de la suppression:", error);
      message.error("Erreur réseau.");
    }
  };

  const handleEdit = (character) => {
    const queryParams = new URLSearchParams({
      id: character.id,
      name: character.name,
      skin: character.skin_index,
      shirt: character.shirt_index,
      pants: character.pants_index,
      eye: character.eye_index,
      mouth: character.mouth_index,
      hair: character.hair_index,
    }).toString();
    router.push(`/characters?${queryParams}`);
  };

  return (
    <div style={{ padding: '24px' }}>
      <h1>Mes personnages</h1>
      <Row gutter={[16, 16]}>
        {characters.map(character => (
          <Col key={character.id} xs={24} sm={12} md={8} lg={6}>
            <Card
              hoverable
              title={character.name}
              actions={[
                <Popconfirm
                  title="Êtes-vous sûr de vouloir supprimer ce personnage ?"
                  onConfirm={() => handleDelete(character.id)}
                  okText="Oui"
                  cancelText="Non"
                >
                  <Button icon={<DeleteOutlined />} danger>Supprimer</Button>
                </Popconfirm>,
                <Button icon={<EditOutlined />} onClick={() => handleEdit(character)}>Modifier</Button>,
              ]}
            >
              <div className="character-display" style={{ margin: '0 auto', marginBottom: '10px' }}>
                {CHARACTER_ELEMENTS.map(partKey => {
                  let partImageUrl = '';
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

                  if (character[backendUrlKey]) {
                    partImageUrl = character[backendUrlKey];
                  } else {
                    partImageUrl = getPartUrl(partKey, character[backendIndexKey]);
                  }

                  return (
                    <img
                      key={partKey}
                      src={partImageUrl}
                      alt={partKey}
                      className={`part-layer ${partKey}`}
                    />
                  );
                })}
              </div>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
}
