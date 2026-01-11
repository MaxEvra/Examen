import { Button, Select, Space, Tag, Typography } from "antd";
import { SwapOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

export default function SceneHeader({
  currentBookTitle,
  onOpenBookSelector,
  scenes,
  currentSceneId,
  onSceneChange,
  onNewScene,
  onSaveScene,
  savingScene,
  sceneLoading,
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        marginBottom: 18,
        flexWrap: "wrap",
      }}
    >
      <div>
        <Text style={{ color: "rgba(255,255,255,0.6)" }}>Création de livre</Text>
        <Title level={3} style={{ color: "white", margin: 0 }}>
          Scène en cours
        </Title>
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
        }}
      >
        <Space size="small" wrap>
          <div style={{
            padding: '8px 12px',
            background: '#f5f5f5',
            borderRadius: 6,
            border: '1px solid #d9d9d9',
            minWidth: 200
          }}>
            <Text strong>{currentBookTitle || 'Aucun livre sélectionné'}</Text>
          </div>
          <Button icon={<SwapOutlined />} onClick={onOpenBookSelector}>
            Changer de livre
          </Button>
        </Space>

        <Space size="small" wrap>
          <Select
            loading={sceneLoading}
            value={currentSceneId}
            style={{ minWidth: 220 }}
            onChange={onSceneChange}
            options={scenes.map((scene) => ({ label: scene.title, value: scene.id }))}
          />
          <Button type="default" onClick={onNewScene}>
            Nouvelle scène
          </Button>
          <Button type="primary" onClick={onSaveScene} loading={savingScene}>
            Sauvegarder la scène
          </Button>
          <Tag color="gold" style={{ fontWeight: 600, padding: "6px 10px" }}>
            Mode édition
          </Tag>
        </Space>
      </div>
    </div>
  );
}
