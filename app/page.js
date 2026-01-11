"use client";

import Link from "next/link";
import { Button, Typography, Card, Space, Divider } from "antd";
import { EditOutlined, BookOutlined, UserOutlined } from "@ant-design/icons";
import { colors } from "@/styles/colors";

const { Title, Paragraph } = Typography;

export default function HomePage() {
  return (
    <main
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        background: colors.primary,
        padding: 24,
      }}
    >
      <Card
        style={{
          textAlign: "center",
          padding: "40px 60px",
          boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
          maxWidth: 500,
        }}
      >
        <img
          src="/logo-cipe-studio/logo.png"
          alt="Cipe Studio"
          style={{ maxWidth: 160, width: "100%", height: "auto", marginBottom: 24 }}
        />
        <Title level={2} style={{ marginBottom: 8 }}>
          Bienvenue sur Cipe Studio
        </Title>
        <Paragraph type="secondary" style={{ fontSize: 16, marginBottom: 32 }}>
          Créez, partagez et découvrez des histoires interactives
        </Paragraph>

        <Space direction="vertical" size="large" style={{ width: "100%" }}>
          {/* Connexion standard */}
          <div>
            <Link href="/login">
              <Button
                type="primary"
                size="large"
                block
                icon={<UserOutlined />}
                style={{
                  backgroundColor: colors.primary2,
                  height: 48,
                  fontSize: 16,
                }}
              >
                Se connecter
              </Button>
            </Link>
          </div>

          <div style={{ marginTop: 8 }}>
            <Link href="/register">
              <Button
                size="large"
                block
                style={{
                  height: 48,
                  fontSize: 16,
                  backgroundColor: colors.secondary3,
                  color: "white",
                }}
              >
                Créer un compte
              </Button>
            </Link>
          </div>
        </Space>
      </Card>
    </main>
  );
}
