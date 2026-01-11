"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Card, Form, Input, Typography, message, Alert } from "antd";
import { EditOutlined, BookOutlined } from "@ant-design/icons";
import { colors } from "@/styles/colors";
import { useUserStore } from "@/store/userStore";
import { useRouter } from "next/navigation";

const { Title, Paragraph, Text } = Typography;

export default function AuthorLoginPage() {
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

      // Vérifier que l'utilisateur est bien un auteur
      if (data.user.role !== "author" && data.user.role !== "admin") {
        setErrorMessage("Ce compte n'est pas un compte auteur.");
        await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "include",
        });
        return;
      }

      // Mettre à jour le store utilisateur global
      useUserStore.getState().setUser(data.user);

      message.success("Connexion réussie. Bienvenue !");

      // Rediriger vers la page "Mes Livres" pour les auteurs
      router.push("/author/my-books");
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
            style={{ maxWidth: 180, width: "100%", height: "auto", marginBottom: 16 }}
          />
          <div style={{ fontSize: 48, marginBottom: 16 }}>
            <EditOutlined style={{ color: colors.primary }} />
          </div>
          <Title level={2} style={{ marginBottom: 8 }}>
            Espace Auteur
          </Title>
          <Paragraph type="secondary" style={{ margin: 0, fontSize: 16 }}>
            Connectez-vous pour accéder à vos livres et créations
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
                  Un administrateur doit approuver votre demande avant que vous puissiez vous connecter.
                  Vous serez notifié par email une fois votre compte validé.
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
              placeholder="votre.email@example.com"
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
          message="Accès réservé aux auteurs"
          description="Cette page de connexion est destinée uniquement aux comptes auteurs."
          type="info"
          showIcon
          icon={<BookOutlined />}
          style={{ marginTop: 24 }}
        />

        <div
          style={{
            marginTop: 24,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <Link href="/" style={{ color: colors.secondary3 }}>
            Retour à l'accueil
          </Link>

          <Link href="/author/register">
            <Button type="link" style={{ color: colors.secondary3 }}>
              Pas encore auteur ? S'inscrire
            </Button>
          </Link>
        </div>

        <div style={{ marginTop: 16, textAlign: "center" }}>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Vous n'êtes pas auteur ?{" "}
            <Link href="/login" style={{ color: colors.primary2 }}>
              Connexion standard
            </Link>
          </Text>
        </div>
      </Card>
    </main>
  );
}
