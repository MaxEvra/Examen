import {
  BoldOutlined,
  FontSizeOutlined,
  ItalicOutlined,
  OrderedListOutlined,
  RedoOutlined,
  UnderlineOutlined,
  UndoOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import { Button, Card, Divider, Space, Typography } from "antd";
import { EditorContent } from "@tiptap/react";

const { Title, Text } = Typography;

export default function EditorPanel({ editor }) {
  return (
    <Card
      style={{
        marginTop: 18,
        borderRadius: 16,
        background: "rgba(245,245,245,0.95)",
        border: "1px solid rgba(0,0,0,0.05)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <Space size="middle">
          <Title level={4} style={{ margin: 0 }}>
            Éditeur de texte
          </Title>
          <Text type="secondary">Tiptap pour votre narration</Text>
        </Space>
        <Space>
          <Button icon={<UndoOutlined />} onClick={() => editor?.chain().focus().undo().run()} disabled={!editor?.can().undo()}>
            Annuler
          </Button>
          <Button icon={<RedoOutlined />} onClick={() => editor?.chain().focus().redo().run()} disabled={!editor?.can().redo()}>
            Refaire
          </Button>
        </Space>
      </div>

      <Divider style={{ margin: "12px 0" }} />

      <div
        style={{
          display: "flex",
          gap: 8,
          flexWrap: "wrap",
          marginBottom: 10,
        }}
      >
        <Button
          icon={<BoldOutlined />}
          type={editor?.isActive("bold") ? "primary" : "default"}
          onClick={() => editor?.chain().focus().toggleBold().run()}
          disabled={!editor}
        />
        <Button
          icon={<ItalicOutlined />}
          type={editor?.isActive("italic") ? "primary" : "default"}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          disabled={!editor}
        />
        <Button
          icon={<UnderlineOutlined />}
          type={editor?.isActive("underline") ? "primary" : "default"}
          onClick={() => editor?.chain().focus().toggleUnderline().run()}
          disabled={!editor}
        />
        <Button
          icon={<FontSizeOutlined />}
          type={editor?.isActive("heading", { level: 3 }) ? "primary" : "default"}
          onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
          disabled={!editor}
        />
        <Button
          icon={<UnorderedListOutlined />}
          type={editor?.isActive("bulletList") ? "primary" : "default"}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
          disabled={!editor}
        />
        <Button
          icon={<OrderedListOutlined />}
          type={editor?.isActive("orderedList") ? "primary" : "default"}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          disabled={!editor}
        />
      </div>

      <EditorContent
        editor={editor}
        style={{
          minHeight: 180,
          padding: 14,
          borderRadius: 12,
          border: "1px solid rgba(0,0,0,0.08)",
          background: "white",
          boxShadow: "inset 0 1px 2px rgba(0,0,0,0.04)",
        }}
      />
    </Card>
  );
}
