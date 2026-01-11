"use client";

import { useState, useEffect } from "react";
import { Table, Button, Card, Typography, Space, message, Modal, Tag, Empty } from "antd";
import { CheckCircleOutlined, CloseCircleOutlined, UserOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

export default function EditorRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  async function fetchRequests() {
    setLoading(true);
    try {
      const res = await fetch("/api/editor-requests");
      if (!res.ok) throw new Error();
      setRequests(await res.json());
    } catch (e) {
      message.error("Erreur de chargement des demandes");
    } finally {
      setLoading(false);
    }
  }

  async function handleApprove(id, name) {
    console.log('🔵 handleApprove appelé avec ID:', id, 'Name:', name);

    // Test direct sans modale pour déboguer
    setProcessing(true);
    try {
      console.log('✅ Approbation éditeur ID:', id);
      const res = await fetch(`/api/editor-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "approve" }),
      });

      console.log('📡 Réponse PATCH - Status:', res.status, res.statusText);

      if (res.ok) {
        message.success(`Demande de ${name} approuvée !`);
        fetchRequests();
      } else {
        const errorText = await res.text();
        console.error("❌ Réponse serveur:", errorText);
        let error = {};
        try {
          error = JSON.parse(errorText);
        } catch (e) {
          console.error("Impossible de parser la réponse JSON");
        }
        message.error(error.error || `Erreur ${res.status}: ${errorText || 'Approbation impossible'}`);
      }
    } catch (error) {
      console.error("❌ Erreur réseau:", error);
      message.error("Erreur réseau: " + error.message);
    } finally {
      setProcessing(false);
    }
  }

  async function handleReject(id, name) {
    console.log('🔵 handleReject appelé avec ID:', id, 'Name:', name);

    // Test direct sans modale pour déboguer
    setProcessing(true);
    try {
      console.log('❌ Rejet éditeur ID:', id);
      const res = await fetch(`/api/editor-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reject" }),
      });

      console.log('📡 Réponse PATCH - Status:', res.status, res.statusText);

      if (res.ok) {
        message.success(`Demande de ${name} rejetée`);
        fetchRequests();
      } else {
        const errorText = await res.text();
        console.error("❌ Réponse serveur:", errorText);
        let error = {};
        try {
          error = JSON.parse(errorText);
        } catch (e) {
          console.error("Impossible de parser la réponse JSON");
        }
        message.error(error.error || `Erreur ${res.status}: ${errorText || 'Rejet impossible'}`);
      }
    } catch (error) {
      console.error("❌ Erreur réseau:", error);
      message.error("Erreur réseau: " + error.message);
    } finally {
      setProcessing(false);
    }
  }

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      width: 80,
    },
    {
      title: "Nom complet",
      key: "fullName",
      render: (_, record) => (
        <Space>
          <UserOutlined />
          <Text strong>
            {record.firstname} {record.name}
          </Text>
        </Space>
      ),
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Statut",
      key: "status",
      width: 120,
      render: () => (
        <Tag color="orange">En attente</Tag>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      width: 220,
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            icon={<CheckCircleOutlined />}
            onClick={() => handleApprove(record.id, `${record.firstname} ${record.name}`)}
            disabled={processing}
          >
            Approuver
          </Button>
          <Button
            danger
            icon={<CloseCircleOutlined />}
            onClick={() => handleReject(record.id, `${record.firstname} ${record.name}`)}
            disabled={processing}
          >
            Rejeter
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <main
      style={{
        padding: 40,
        background: "#f5f5f5",
        minHeight: "100vh",
      }}
    >
      <Title level={2} style={{ textAlign: "center", marginBottom: 40 }}>
        Demandes d'Éditeurs en Attente
      </Title>

      <Card style={{ maxWidth: 1200, margin: "0 auto" }}>
        <Table
          dataSource={requests}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          locale={{
            emptyText: (
              <Empty
                description="Aucune demande en attente"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            ),
          }}
        />
      </Card>

      {requests.length > 0 && (
        <div style={{ textAlign: "center", marginTop: 24 }}>
          <Text type="secondary">
            {requests.length} demande{requests.length > 1 ? "s" : ""} en attente de validation
          </Text>
        </div>
      )}
    </main>
  );
}
