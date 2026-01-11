"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Card, Form, Input, Typography, message, Alert } from "antd";
import { SafetyOutlined, LockOutlined } from "@ant-design/icons";
import { colors } from "@/styles/colors";
import { useUserStore } from "@/store/userStore";
import { useRouter } from "next/navigation";

const { Title, Paragraph, Text } = Typography;

export default function AdminLoginPage() {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const router = useRouter();

  async function handleSubmit(values) {
    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
        credentials: "include",
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data?.error || "Impossible de se connecter.");
        return;
      }

      // Vérifier que l'utilisateur est bien un admin
      if (data.user.role !== "admin") {
        setErrorMessage("Ce compte n'est pas un compte administrateur.");
        await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "include",
        });
        return;
      }

      useUserStore.getState().setUser(data.user);
      message.success("Connexion administrateur réussie.");
      router.push("/admin/admin");
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: `linear-gradient(135deg, ${colors.background.light}, ${colors.primary})`,
        padding: 24,
      }}
    >
      <Card style={{ width: 460, boxShadow: "0 8px 24px rgba(0,0,0,0.1)" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>
            <SafetyOutlined style={{ color: "#f5222d" }} />
          </div>
          <Title level={2} style={{ marginBottom: 8 }}>
            Espace Administrateur
          </Title>
          <Paragraph type="secondary" style={{ margin: 0, fontSize: 16 }}>
            Accès sécurisé réservé aux administrateurs
          </Paragraph>
        </div>

        {errorMessage && (
          <Alert
            message="Erreur de connexion"
            description={errorMessage}
            type="error"
            showIcon
            closable
            onClose={() => setErrorMessage(null)}
            style={{ marginBottom: 24 }}
          />
        )}

        <Form layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Email requis" },
              { type: "email", message: "Email invalide" },
            ]}
          >
            <Input
              prefix={<LockOutlined />}
              placeholder="admin@cipe-studio.com"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Mot de passe"
            name="password"
            rules={[{ required: true, message: "Mot de passe requis" }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="••••••••"
              size="large"
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            block
            size="large"
            loading={loading}
            danger
            style={{
              height: 48,
              fontSize: 16,
              marginTop: 8,
            }}
          >
            Se connecter
          </Button>
        </Form>

        <Alert
          message="Accès réservé aux administrateurs"
          description="Cette page de connexion est destinée uniquement aux comptes administrateurs."
          type="error"
          showIcon
          icon={<SafetyOutlined />}
          style={{ marginTop: 24 }}
        />

        <div
          style={{
            marginTop: 24,
            textAlign: "center",
          }}
        >
          <Text type="secondary" style={{ fontSize: 13 }}>
            Vous n'êtes pas administrateur ?{" "}
            <Link href="/login" style={{ color: colors.primary }}>
              Connexion standard
            </Link>
          </Text>
        </div>
      </Card>
    </main>
  );
}
