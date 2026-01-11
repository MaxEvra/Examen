"use client";

import { useState, useEffect } from "react";
import { Table, Button, Form, Input, Select, Card, Typography, Space, message } from "antd";

const { Title } = Typography;

export default function AdminDashboardUsers() {
  const [users, setUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null);

  const [formCreate] = Form.useForm();
  const [formUpdate] = Form.useForm();

  // Charger les utilisateurs au chargement
  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    try {
      const res = await fetch("/api/users");
      if (!res.ok) throw new Error();
      const allUsers = await res.json();
      // Filtrer pour ne montrer que les utilisateurs actifs (pas en attente)
      setUsers(allUsers.filter(user => user.isactive !== false));
    } catch (e) {
      message.error("Erreur de chargement des utilisateurs");
    }
  }

  // Création utilisateur
  async function onCreate(values) {
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (res.ok) {
      message.success("Utilisateur créé !");
      formCreate.resetFields();
      fetchUsers();
    } else {
      message.error("Erreur lors de la création");
    }
  }

  // Mise à jour
  async function onUpdate(values) {
    try {
      console.log('✏️ Tentative de mise à jour de l\'utilisateur ID:', editingUser.id, 'Valeurs:', values);
      const res = await fetch(`/api/users/${editingUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
        credentials: "include",
      });

      console.log('📡 Réponse PATCH - Status:', res.status, res.statusText);

      if (res.ok) {
        message.success("Utilisateur mis à jour !");
        setEditingUser(null);
        formUpdate.resetFields();
        fetchUsers();
      } else {
        const errorText = await res.text();
        console.error("❌ Réponse serveur:", errorText);
        let error = {};
        try {
          error = JSON.parse(errorText);
        } catch (e) {
          console.error("Impossible de parser la réponse JSON");
        }
        message.error(error.error || `Erreur ${res.status}: ${errorText || 'Mise à jour impossible'}`);
        console.error("Erreur PATCH:", error);
      }
    } catch (error) {
      message.error("Erreur réseau");
      console.error("❌ Erreur réseau:", error);
    }
  }

  // Suppression
  async function onDelete(id) {
    try {
      console.log('🗑️ Tentative de suppression de l\'utilisateur ID:', id);
      const res = await fetch(`/api/users/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      console.log('📡 Réponse DELETE - Status:', res.status, res.statusText);

      if (res.ok) {
        message.success("Utilisateur supprimé");
        fetchUsers();
      } else {
        const errorText = await res.text();
        console.error("❌ Réponse serveur:", errorText);
        let error = {};
        try {
          error = JSON.parse(errorText);
        } catch (e) {
          console.error("Impossible de parser la réponse JSON");
        }
        message.error(error.error || `Erreur ${res.status}: ${errorText || 'Suppression impossible'}`);
        console.error("Erreur DELETE:", error);
      }
    } catch (error) {
      message.error("Erreur réseau");
      console.error("❌ Erreur réseau:", error);
    }
  }

  // Quand on clique sur "Modifier"
  function startEditing(record) {
    setEditingUser(record);
    formUpdate.setFieldsValue({
      firstName: record.firstname,
      name: record.name,
      email: record.email,
      role: record.role,
    });
  }

  return (
    <main
      style={{
        padding: 40,
        background: "#f5f5f5",
        minHeight: "100vh",
      }}
    >
      <Title level={2} style={{ textAlign: "center", marginBottom: 40 }}>
        Dashboard Administrateur – Gestion des utilisateurs
      </Title>

      {/* --- Liste des utilisateurs --- */}
      <Card title="Liste des utilisateurs" style={{ marginBottom: 40 }}>
        <Table
          dataSource={users}
          rowKey="id"
          scroll={{ x: "max-content" }}
          columns={[
            { title: "ID", dataIndex: "id", width: 70 },
            { title: "Nom", dataIndex: "name" },
            { title: "Prénom", dataIndex: "firstname" },
            { title: "Email", dataIndex: "email" },
            { title: "Rôle", dataIndex: "role" },
            {
              title: "Actions",
              render: (_, record) => (
                <Space>
                  <Button onClick={() => startEditing(record)}>Modifier</Button>
                  <Button danger onClick={() => onDelete(record.id)}>
                    Supprimer
                  </Button>
                </Space>
              ),
            },
          ]}
        />
      </Card>

      {/* --- Formulaire de mise à jour --- */}
      {editingUser && (
        <Card
          title={`Modifier l'utilisateur : ${editingUser.firstname} ${editingUser.name}`}
          style={{ marginBottom: 40 }}
        >
          <Form form={formUpdate} layout="vertical" onFinish={onUpdate}>
            <Space direction="vertical" style={{ width: "100%" }}>
              <Space>
                <Form.Item name="firstName" label="Prénom" rules={[{ required: true }]}>
                  <Input placeholder="Prénom" />
                </Form.Item>
                <Form.Item name="name" label="Nom" rules={[{ required: true }]}>
                  <Input placeholder="Nom" />
                </Form.Item>
              </Space>

              <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}>
                <Input placeholder="Adresse email" />
              </Form.Item>

              <Form.Item name="role" label="Rôle">
                <Select
                  options={[
                    { label: "Admin", value: "admin" },
                    { label: "Auteur", value: "author" },
                    { label: "Éditeur", value: "editor" },
                    { label: "Lecteur", value: "reader" },
                  ]}
                />
              </Form.Item>

              <Space>
                <Button type="primary" htmlType="submit">
                  Sauvegarder
                </Button>
                <Button onClick={() => setEditingUser(null)}>Annuler</Button>
              </Space>
            </Space>
          </Form>
        </Card>
      )}

      {/* --- Formulaire création --- */}
      <Card title="Créer un utilisateur">
        <Form form={formCreate} layout="vertical" onFinish={onCreate}>
          <Space direction="vertical" style={{ width: "100%" }}>
            <Space>
              <Form.Item name="firstName" label="Prénom" rules={[{ required: true }]}>
                <Input placeholder="Prénom" />
              </Form.Item>

              <Form.Item name="name" label="Nom" rules={[{ required: true }]}>
                <Input placeholder="Nom" />
              </Form.Item>
            </Space>

            <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}>
              <Input placeholder="Adresse email" />
            </Form.Item>

            <Form.Item name="password" label="Mot de passe" rules={[{ required: true }]}>
              <Input.Password placeholder="Mot de passe" />
            </Form.Item>

            <Form.Item name="isAgeMajor" label="Âge majeur" valuePropName="checked" initialValue={true}>
              <Input type="checkbox" />
            </Form.Item>

            <Form.Item name="role" label="Rôle" initialValue="user">
              <Select
                options={[
                  { label: "Admin", value: "admin" },
                  { label: "Auteur", value: "author" },
                  { label: "Éditeur", value: "editor" },
                  { label: "Utilisateur/joueur", value: "user" },
                ]}
              />
            </Form.Item>

            <Button type="primary" htmlType="submit">
              Créer l’utilisateur
            </Button>
          </Space>
        </Form>
      </Card>
    </main>
  );
}
