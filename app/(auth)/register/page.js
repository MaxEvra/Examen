"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Button,
  Card,
  Form,
  Input,
  Typography,
  Select,
  Checkbox,
  Space,
  message,
  Alert,
} from "antd";
import { colors } from "@/styles/colors";

const { Title, Paragraph, Text } = Typography;

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [createdUser, setCreatedUser] = useState(null);
  const [error, setError] = useState(null);
  const [form] = Form.useForm();

  async function handleSubmit(values) {
    setLoading(true);
    setCreatedUser(null);
    setError(null);

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Erreur lors de la création du compte.");
      }

      message.success("Compte créé avec succès !");
      setCreatedUser(values);
      form.resetFields();
    } catch (error) {
      setError(error.message);
      message.error(error.message);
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
      <Card style={{ width: 480, boxShadow: "0 8px 24px rgba(0,0,0,0.1)" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <Title level={3} style={{ marginBottom: 8 }}>
            Créer un compte
          </Title>
          <Paragraph type="secondary" style={{ margin: 0 }}>
            Rejoignez la plateforme et accédez à vos espaces sécurisés.
          </Paragraph>
        </div>

        {error && (
          <Alert
            message="Erreur"
            description={error}
            type="error"
            showIcon
            closable
            onClose={() => setError(null)}
            style={{ marginBottom: 24 }}
          />
        )}

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ isAgeMajor: false, isActive: true, role: "user" }}
        >
          <Space style={{ width: "100%" }} size="middle">
            <Form.Item
              label="Prénom"
              name="firstName"
              rules={[{ required: true, message: "Veuillez saisir votre prénom." }]}
              style={{ flex: 1 }}
            >
              <Input placeholder="Prénom" />
            </Form.Item>

            <Form.Item
              label="Nom"
              name="name"
              rules={[{ required: true, message: "Veuillez saisir votre nom." }]}
              style={{ flex: 1 }}
            >
              <Input placeholder="Nom" />
            </Form.Item>
          </Space>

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

          <Form.Item
            name="isAgeMajor"
            valuePropName="checked"
          >
            <Checkbox>Je confirme être majeur(e)</Checkbox>
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            block
            size="large"
            loading={loading}
            style={{ backgroundColor: colors.primary2 }}
          >
            Créer le compte
          </Button>
        </Form>

        {createdUser && (
          <Alert
            style={{ marginTop: 24 }}
            message="Compte créé"
            description={
              <div>
                <Text strong>
                  {createdUser.firstName} {createdUser.name}
                </Text>
                <br />
                <Text type="secondary">{createdUser.email}</Text>
              </div>
            }
            type="success"
            showIcon
          />
        )}

        <div
          style={{
            marginTop: 24,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Link href="/" style={{ color: colors.secondary3 }}>
            Retour à la page d'acceuil
          </Link>

          <Link href="/login">
            <Button type="link" style={{ color: colors.secondary3 }}>
              Déjà un compte ? Se connecter
            </Button>
          </Link>
        </div>
      </Card>
    </main>
  );
}
