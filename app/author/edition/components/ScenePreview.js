import { Card, Typography } from "antd";
import Image from "next/image";
import { colors } from "@/styles/colors";
import { characterParts } from "@/data/characterParts";

const { Title, Text } = Typography;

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

export default function ScenePreview({ background, sceneTitle, characters }) {
  return (
    <Card
      styles={{ body: { padding: 0 } }}
      style={{
        borderRadius: 18,
        overflow: "hidden",
        background: colors.third,
        border: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <div
        style={{
          position: "relative",
          height: 360,
          backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.25), rgba(0,0,0,0.6)), url(${background})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            backdropFilter: "blur(8px)",
            background: "rgba(0,0,0,0.35)",
            padding: "10px 14px",
            borderRadius: 12,
          }}
        >
          <Text style={{ color: "white", display: "block", fontSize: 12 }}>Scène</Text>
          <Title level={4} style={{ color: "white", margin: 0 }}>
            {sceneTitle}
          </Title>
        </div>

        {characters.map((char) => (
          <div
            key={char.id}
            style={{
              position: "absolute",
              bottom: 0,
              left: `${char.x}%`,
              transform: "translateX(-50%)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                position: "relative",
                width: 160,
                height: 220,
                filter: "drop-shadow(0 10px 25px rgba(0,0,0,0.35))",
                transform: char.isFlipped ? "scaleX(-1)" : "none",
              }}
            >
              {char.src ? (
                <Image src={char.src} alt={char.name} fill unoptimized style={{ objectFit: "contain" }} />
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
            <Text style={{ color: "white", fontWeight: 600 }}>{char.name}</Text>
          </div>
        ))}
      </div>
    </Card>
  );
}
