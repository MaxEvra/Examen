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
import { SafetyOutlined, TeamOutlined } from "@ant-design/icons";
import { colors } from "@/styles/colors";

const { Title, Paragraph, Text } = Typography;

export default function AdminRegisterPage() {
  const [loading, setLoading] = useState(false);
  const [createdUser, setCreatedUser] = useState(null);
  const [form] = Form.useForm();

  async function handleSubmit(values) {
    setLoading(true);
    setCreatedUser(null);

    try {
      const adminData = {
        ...values,
        role: "admin",
        isActive: false,
      };

      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(adminData),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Erreur lors de la création du compte.");
      }

      message.success("Demande d'accès administrateur envoyée !");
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
        background: `linear-gradient(135deg, ${colors.background.light}, ${colors.primary})`,
        padding: 24,
      }}
    >
      <Card style={{ width: 520, boxShadow: "0 8px 24px rgba(0,0,0,0.1)" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>
            <SafetyOutlined style={{ color: "#f5222d" }} />
          </div>
          <Title level={2} style={{ marginBottom: 8 }}>
            Demande d'Accès Administrateur
          </Title>
          <Paragraph type="secondary" style={{ margin: 0, fontSize: 16 }}>
            Accès réservé au personnel autorisé uniquement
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
            label="Email professionnel"
            name="email"
            rules={[
              { required: true, message: "Email requis" },
              { type: "email", message: "Email invalide" },
            ]}
          >
            <Input
              placeholder="admin@cipe-studio.com"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Mot de passe"
            name="password"
            rules={[
              { required: true, message: "Mot de passe requis" },
              { min: 8, message: "Minimum 8 caractères pour un compte admin" },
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
                    : Promise.reject(new Error("Vous devez être majeur")),
              },
            ]}
          >
            <Checkbox>Je confirme être majeur(e)</Checkbox>
          </Form.Item>

          <Alert
            message="Accès Administrateur"
            description={
              <ul style={{ marginBottom: 0, paddingLeft: 20 }}>
                <li>Gestion complète des utilisateurs</li>
                <li>Validation des demandes d'auteurs et d'éditeurs</li>
                <li>Gestion des maisons d'édition</li>
                <li>Accès à toutes les fonctionnalités du système</li>
              </ul>
            }
            type="error"
            showIcon
            icon={<SafetyOutlined />}
            style={{ marginBottom: 24 }}
          />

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
            }}
          >
            Demander un accès administrateur
          </Button>
        </Form>

        {createdUser && (
          <Alert
            style={{ marginTop: 24 }}
            message="Demande envoyée !"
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
                  ⏳ Votre demande d'accès administrateur est en attente de validation par un super-administrateur.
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
          <Link href="/" style={{ color: colors.third }}>
            Retour à l'accueil
          </Link>

          <Link href="/admin/login">
            <Button type="link" style={{ color: "#f5222d" }}>
              Déjà admin ? Se connecter
            </Button>
          </Link>
        </div>
      </Card>
    </main>
  );
}
