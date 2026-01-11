"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Button,
  Card,
  Form,
  Input,
  Typography,
  Checkbox,
  Space,
  Select,
  message,
  Alert,
} from "antd";
import { TeamOutlined, CheckSquareOutlined } from "@ant-design/icons";
import { colors } from "@/styles/colors";

const { Title, Paragraph, Text } = Typography;

export default function EditorRegisterPage() {
  const [loading, setLoading] = useState(false);
  const [createdUser, setCreatedUser] = useState(null);
  const [publishers, setPublishers] = useState([]);
  const [publishersLoading, setPublishersLoading] = useState(true);
  const [form] = Form.useForm();

  useEffect(() => {
    let isMounted = true;

    async function loadPublishers() {
      try {
        const res = await fetch("/api/publishers", { cache: "no-store" });
        if (!res.ok) {
          throw new Error("Erreur lors du chargement des maisons d'édition.");
        }
        const data = await res.json();
        if (isMounted) {
          setPublishers(data);
        }
      } catch (error) {
        message.error(error.message);
      } finally {
        if (isMounted) {
          setPublishersLoading(false);
        }
      }
    }

    loadPublishers();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleSubmit(values) {
    setLoading(true);
    setCreatedUser(null);

    try {
      const editorData = {
        ...values,
        role: "editor",
        isActive: false,
      };

      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editorData),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Erreur lors de la création du compte.");
      }

      message.success("Demande d'accès éditeur envoyée !");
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
            <CheckSquareOutlined style={{ color: colors.primary }} />
          </div>
          <Title level={2} style={{ marginBottom: 8 }}>
            Devenir Éditeur
          </Title>
          <Paragraph type="secondary" style={{ margin: 0, fontSize: 16 }}>
            Rejoignez une maison d'édition et validez les manuscrits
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
              placeholder="editeur@maison-edition.com"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Maison d'édition"
            name="publisherId"
            rules={[{ required: true, message: "Maison d'édition requise" }]}
          >
            <Select
              placeholder="Sélectionnez une maison d'édition"
              size="large"
              loading={publishersLoading}
              disabled={publishersLoading || publishers.length === 0}
              options={publishers.map((publisher) => ({
                value: publisher.id,
                label: publisher.name,
              }))}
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
                    : Promise.reject(new Error("Vous devez être majeur")),
              },
            ]}
          >
            <Checkbox>Je confirme être majeur(e)</Checkbox>
          </Form.Item>

          <Alert
            message="En tant qu'éditeur, vous pourrez :"
            description={
              <ul style={{ marginBottom: 0, paddingLeft: 20 }}>
                <li>Évaluer les manuscrits soumis à votre maison d'édition</li>
                <li>Accepter ou refuser les soumissions</li>
                <li>Gérer le statut des livres (révision, accepté, publié)</li>
                <li>Suivre les statistiques de votre maison d'édition</li>
              </ul>
            }
            type="info"
            showIcon
            icon={<TeamOutlined />}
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
            Créer mon compte éditeur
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
                  ⏳ Votre demande est en attente de validation par un administrateur.
                  Une maison d'édition vous sera assignée après approbation.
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

          <Link href="/editor/login">
            <Button type="link" style={{ color: colors.secondary3 }}>
              Déjà éditeur ? Se connecter
            </Button>
          </Link>
        </div>
      </Card>
    </main>
  );
}
