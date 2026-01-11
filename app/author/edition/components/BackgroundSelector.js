import { useRef } from "react";
import { Button, Card, Input, Space, Typography } from "antd";
import { PictureOutlined } from "@ant-design/icons";
import { colors } from "@/styles/colors";

const { Text } = Typography;

export default function BackgroundSelector({
  sceneTitle,
  onTitleChange,
  background,
  presets,
  onSelectBackground,
  onUpload,
}) {
  const fileInputRef = useRef(null);

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  return (
    <Card
      title={
        <Space>
          <PictureOutlined />
          <span>Fond de scène</span>
        </Space>
      }
      style={{ borderRadius: 16, background: colors.third }}
    >
      <Space direction="vertical" style={{ width: "100%" }} size="middle">
        <Input placeholder="Titre de la scène" value={sceneTitle} onChange={onTitleChange} />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {presets.map((bg) => (
            <button
              key={bg}
              onClick={() => onSelectBackground(bg)}
              style={{
                width: 70,
                height: 70,
                borderRadius: 12,
                border: background === bg ? "2px solid #fff" : "1px solid rgba(255,255,255,0.2)",
                backgroundImage: `url(${bg})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                cursor: "pointer",
              }}
              aria-label="Choisir ce fond"
            />
          ))}
        </div>

        <div>
          <input ref={fileInputRef} id="bgUpload" type="file" accept="image/*" onChange={onUpload} style={{ display: "none" }} />
          <Space>
            <Button icon={<PictureOutlined />} type="default" onClick={openFilePicker}>
              Importer un fond
            </Button>
            <Text style={{ color: "rgba(255,255,255,0.75)" }}>PNG/JPG</Text>
          </Space>
        </div>
      </Space>
    </Card>
  );
}
