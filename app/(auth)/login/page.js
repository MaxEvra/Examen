"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Card, Form, Input, Typography, message, Alert } from "antd";
import { colors } from "@/styles/colors";
import { useUserStore } from "@/store/userStore";
import { useRouter } from "next/navigation";

const { Title, Paragraph } = Typography;

export default function LoginPage() {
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

      // Mettre à jour le store utilisateur global
      useUserStore.getState().setUser(data.user);

      message.success("Connexion reussie.");

      router.push("/books");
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
      <Card style={{ width: 420, boxShadow: "0 8px 24px rgba(0,0,0,0.1)" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <img
            src="/logo-cipe-studio/logo.png"
            alt="Cipe Studio"
            style={{ maxWidth: 180, width: "100%", height: "auto", marginBottom: 16 }}
          />
          <Title level={3} style={{ marginBottom: 8 }}>
            Connexion
          </Title>
          <Paragraph type="secondary" style={{ margin: 0 }}>
            Accedez a vos espaces securises.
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
              { required: true, message: "Veuillez saisir votre email." },
              { type: "email", message: "Email invalide." },
            ]}
          >
            <Input placeholder="prenom.nom@example.com" />
          </Form.Item>

          <Form.Item
            label="Mot de passe"
            name="password"
            rules={[{ required: true, message: "Mot de passe requis." }]}
          >
            <Input.Password placeholder="********" />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            block
            size="large"
            loading={loading}
            style={{ backgroundColor: colors.primary2 }}
          >
            Se connecter
          </Button>
        </Form>

        <div
          style={{
            marginTop: 24,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Link href="/" style={{ color: colors.secondary3 }}>Retour a l'accueil</Link>
          <Link href="/register">
            <Button type="link" className="auth-link-button" style={{ color: colors.secondary3 }}>
              Créer un compte
            </Button>
          </Link>
        </div>
      </Card>
    </main>
  );
}
