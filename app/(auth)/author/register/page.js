"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Button,
  Card,
  Form,
  Input,
  Typography,
  Checkbox,
  Space,
  message,
  Alert,
} from "antd";
import { BookOutlined, EditOutlined } from "@ant-design/icons";
import { colors } from "@/styles/colors";

const { Title, Paragraph, Text } = Typography;

export default function AuthorRegisterPage() {
  const [loading, setLoading] = useState(false);
  const [createdUser, setCreatedUser] = useState(null);
  const [form] = Form.useForm();

  async function handleSubmit(values) {
    setLoading(true);
    setCreatedUser(null);

    try {
      // Forcer le rôle à "author" et isActive à false (en attente de validation)
      const authorData = {
        ...values,
        role: "author",
        isActive: false, // En attente de validation par un admin
      };

      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(authorData),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Erreur lors de la création du compte.");
      }

      message.success("Demande d'inscription envoyée avec succès !");
      setCreatedUser(values);
      form.resetFields();
    } catch (error) {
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
      <Card style={{ width: 520, boxShadow: "0 8px 24px rgba(0,0,0,0.1)" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>
            <EditOutlined style={{ color: colors.primary }} />
          </div>
          <Title level={2} style={{ marginBottom: 8 }}>
            Devenir Auteur
          </Title>
          <Paragraph type="secondary" style={{ margin: 0, fontSize: 16 }}>
            Créez votre compte auteur et commencez à écrire vos histoires interactives
          </Paragraph>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ isAgeMajor: false }}
        >
          <Space direction="horizontal" style={{ width: "100%", gap: 16 }}>
            <Form.Item
              label="Prénom"
              name="firstName"
              rules={[{ required: true, message: "Prénom requis" }]}
              style={{ flex: 1, marginBottom: 16 }}
            >
              <Input placeholder="Prénom" size="large" />
            </Form.Item>

            <Form.Item
              label="Nom"
              name="name"
              rules={[{ required: true, message: "Nom requis" }]}
              style={{ flex: 1, marginBottom: 16 }}
            >
              <Input placeholder="Nom" size="large" />
            </Form.Item>
          </Space>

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
            rules={[
              { required: true, message: "Mot de passe requis" },
              { min: 6, message: "Minimum 6 caractères" },
            ]}
          >
            <Input.Password
              placeholder="••••••••"
              size="large"
            />
          </Form.Item>

          <Form.Item
            name="isAgeMajor"
            valuePropName="checked"
            rules={[
              {
                validator: (_, value) =>
                  value
                    ? Promise.resolve()
                    : Promise.reject(new Error("Vous devez être majeur pour créer un compte auteur")),
              },
            ]}
          >
            <Checkbox>Je confirme être majeur(e)</Checkbox>
          </Form.Item>

          <Alert
            message="En tant qu'auteur, vous pourrez :"
            description={
              <ul style={{ marginBottom: 0, paddingLeft: 20 }}>
                <li>Créer et éditer vos livres interactifs</li>
                <li>Soumettre vos œuvres aux maisons d'édition</li>
                <li>Suivre le statut de vos soumissions</li>
                <li>Gérer vos personnages et scènes</li>
              </ul>
            }
            type="info"
            showIcon
            icon={<BookOutlined />}
            style={{ marginBottom: 24 }}
          />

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
            }}
          >
            Créer mon compte auteur
          </Button>
        </Form>

        {createdUser && (
          <Alert
            style={{ marginTop: 24 }}
            message="Demande d'inscription envoyée !"
            description={
              <div>
                <Text strong>
                  {createdUser.firstName} {createdUser.name}
                </Text>
                <br />
                <Text type="secondary">{createdUser.email}</Text>
                <br />
                <br />
                <Text type="warning">
                  ⏳ Votre demande est en attente de validation par un administrateur.
                  Vous recevrez une notification une fois votre compte approuvé.
                </Text>
              </div>
            }
            type="warning"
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
            Retour à l'accueil
          </Link>

          <Link href="/author/login">
            <Button type="link" style={{ color: colors.secondary3 }}>
              Déjà auteur ? Se connecter
            </Button>
          </Link>
        </div>
      </Card>
    </main>
  );
}
