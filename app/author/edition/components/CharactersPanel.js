import { Button, Card, Input, Select, Slider, Space, Tag, Typography } from "antd";
import Image from "next/image";
import { UserOutlined, SwapOutlined } from "@ant-design/icons";
import { colors } from "@/styles/colors";
import { characterParts } from "@/data/characterParts";

const { Text } = Typography;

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

export default function CharactersPanel({
  characters,
  savedCharacters,
  onSelectCharacter,
  onPositionChange,
  onFlipCharacter,
  onAddCharacter,
  onRemoveCharacter,
  canAddCharacter,
  canRemoveCharacter,
}) {
  return (
    <Card
      title={
        <Space style={{ width: "100%", justifyContent: "space-between" }}>
          <Space>
            <UserOutlined />
            <span>Personnages</span>
          </Space>
          <Button size="small" onClick={onAddCharacter} disabled={!canAddCharacter}>
            Ajouter
          </Button>
        </Space>
      }
      style={{ marginTop: 12, borderRadius: 16, background: colors.third }}
    >
      <Space direction="vertical" style={{ width: "100%" }} size="middle">
        {characters.map((char) => (
          <div
            key={char.id}
            style={{
              padding: 12,
              borderRadius: 12,
              background: "rgba(0,0,0,0.08)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 8,
                gap: 8,
                flexWrap: "wrap",
              }}
            >
              <Space>
                <div
                  style={{
                    position: "relative",
                    width: 50,
                    height: 50,
                    borderRadius: "50%",
                    overflow: "hidden",
                    border: "1px solid rgba(255,255,255,0.3)",
                  }}
                >
                  {char.src ? (
                    <Image src={char.src} alt={char.name} fill unoptimized style={{ objectFit: "cover" }} />
                  ) : (
                    <div className="character-display" style={{ width: "100%", height: "100%", margin: 0 }}>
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
                <div>
                  <Text strong style={{ color: "white" }}>
                    {char.name}
                  </Text>
                  {(char.id === "hero" || characters.indexOf(char) === 0) && (
                    <Tag color="gold" style={{ marginLeft: 8 }}>
                      Principal
                    </Tag>
                  )}
                  <Select
                    allowClear
                    placeholder="Choisir un personnage"
                    style={{ width: 200, marginTop: 6 }}
                    value={char.characterId || undefined}
                    options={(savedCharacters || []).map((saved) => ({
                      label: saved.name,
                      value: saved.id,
                    }))}
                    onChange={(value) => onSelectCharacter?.(char.id, value)}
                  />
                  <Text style={{ color: "rgba(255,255,255,0.7)", display: "block" }}>
                    Position: {char.x}%
                  </Text>
                </div>
              </Space>
              <Space wrap size="small">
                <Button
                  size="small"
                  icon={<SwapOutlined />}
                  onClick={() => onFlipCharacter?.(char.id)}
                >
                  Retourner
                </Button>
                <Button
                  size="small"
                  danger
                  onClick={() => onRemoveCharacter?.(char.id)}
                  disabled={!canRemoveCharacter}
                >
                  Supprimer
                </Button>
              </Space>
            </div>
            <Slider min={5} max={95} value={char.x} onChange={(value) => onPositionChange(char.id, value)} />
          </div>
        ))}
      </Space>
    </Card>
  );
}