"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Card, Form, Input, Typography, message, Alert } from "antd";
import { CheckSquareOutlined, TeamOutlined } from "@ant-design/icons";
import { colors } from "@/styles/colors";
import { useUserStore } from "@/store/userStore";
import { useRouter } from "next/navigation";

const { Title, Paragraph, Text } = Typography;

export default function EditorLoginPage() {
  const [loading, setLoading] = useState(false);
  const [pendingMessage, setPendingMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const router = useRouter();

  async function handleSubmit(values) {
    setLoading(true);
    setPendingMessage(null);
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
        // Si le compte est en attente de validation
        if (res.status === 403 && data?.error?.includes("attente")) {
          setPendingMessage(data.error);
          return;
        }
        setErrorMessage(data?.error || "Impossible de se connecter.");
        return;
      }

      // Vérifier que l'utilisateur est bien un éditeur
      if (data.user.role !== "editor" && data.user.role !== "admin") {
        setErrorMessage("Ce compte n'est pas un compte éditeur.");
        await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "include",
        });
        return;
      }

      useUserStore.getState().setUser(data.user);
      message.success("Connexion réussie. Bienvenue !");
      router.push("/editor/dashboard");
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
        background: colors.primary,
        padding: 24,
      }}
    >
      <Card style={{ width: 460, boxShadow: "0 8px 24px rgba(0,0,0,0.1)" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>        
          <img
            src="/logo-cipe-studio/logo.png"
            alt="Cipe Studio"
            style={{ maxWidth: 200, width: "100%", height: "auto", marginBottom: 16 }}
          />
          <div style={{ fontSize: 48, marginBottom: 16 }}>
            <CheckSquareOutlined style={{ color: colors.primary }} />
          </div>
          <Title level={2} style={{ marginBottom: 8 }}>
            Espace Éditeur
          </Title>
          <Paragraph type="secondary" style={{ margin: 0, fontSize: 16 }}>
            Connectez-vous pour gérer vos manuscrits
          </Paragraph>
        </div>

        {pendingMessage && (
          <Alert
            message="Compte en attente de validation"
            description={
              <div>
                <Text>{pendingMessage}</Text>
                <br />
                <br />
                <Text type="secondary">
                  Un administrateur doit approuver votre demande et vous assigner à une maison d'édition
                  avant que vous puissiez vous connecter. Vous serez notifié par email une fois votre compte validé.
                </Text>
              </div>
            }
            type="warning"
            showIcon
            closable
            onClose={() => setPendingMessage(null)}
            style={{ marginBottom: 24 }}
          />
        )}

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
              placeholder="editeur@maison-edition.com"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Mot de passe"
            name="password"
            rules={[{ required: true, message: "Mot de passe requis" }]}
          >
            <Input.Password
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
            style={{
              backgroundColor: colors.primary2,
              height: 48,
              fontSize: 16,
              marginTop: 8,
            }}
          >
            Se connecter
          </Button>
        </Form>

        <Alert
          message="Accès réservé aux éditeurs"
          description="Cette page de connexion est destinée uniquement aux comptes éditeurs."
          type="info"
          showIcon
          icon={<TeamOutlined />}
          style={{ marginTop: 24 }}
        />

        <div
          style={{
            marginTop: 16,
            textAlign: "center",
          }}
        >
          <Text type="secondary" style={{ fontSize: 13 }}>
            Vous n'êtes pas éditeur ?{" "}
            <Link href="/login" style={{ color: colors.primary }}>
              Connexion standard
            </Link>
          </Text>
        </div>
      </Card>
    </main>
  );
}
