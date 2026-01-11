"use client";

import { useEffect, useState } from "react";
import { Card, Typography, Table, Tag, Button, Select, message, Space, Empty, Statistic, Row, Col, Modal, Form, Input, List } from "antd";
import { CheckCircleOutlined, CloseCircleOutlined, EyeOutlined } from "@ant-design/icons";
import { useCurrentUser } from "@/store/useCurrentUser";
import { useRouter } from "next/navigation";

const { Title, Text } = Typography;

export default function EditorDashboard() {
  const [books, setBooks] = useState([]);
  const [publisher, setPublisher] = useState(null);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [collections, setCollections] = useState([]);
  const [collectionsLoading, setCollectionsLoading] = useState(false);
  const [collectionModalOpen, setCollectionModalOpen] = useState(false);
  const [collectionCreating, setCollectionCreating] = useState(false);
  const [addBookModalOpen, setAddBookModalOpen] = useState(false);
  const [addBookCollectionName, setAddBookCollectionName] = useState("");
  const [addingBook, setAddingBook] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const { user } = useCurrentUser();
  const [collectionForm] = Form.useForm();
  const [addBookForm] = Form.useForm();
  const router = useRouter();

  useEffect(() => {
    if (user?.role === "editor" || user?.role === "admin") {
      fetchPublisher();
      fetchBooks();
      fetchCollections();
    }
  }, [user]);

  async function fetchPublisher() {
    try {
      const res = await fetch("/api/editors/me/publisher");
      if (res.ok) {
        setPublisher(await res.json());
      } else if (res.status === 404) {
        message.warning("Aucune maison d'édition ne vous a été assignée");
      }
    } catch (error) {
      console.error("Erreur chargement publisher:", error);
    }
  }

  async function fetchBooks() {
    setLoading(true);
    try {
      const res = await fetch("/api/editors/me/books");
      if (res.ok) {
        setBooks(await res.json());
      } else {
        message.error("Erreur lors du chargement des livres");
      }
    } catch (error) {
      message.error("Erreur réseau");
    } finally {
      setLoading(false);
    }
  }

  async function fetchCollections() {
    setCollectionsLoading(true);
    try {
      const res = await fetch("/api/collections");
      if (res.ok) {
        setCollections(await res.json());
      } else {
        message.error("Erreur lors du chargement des collections");
      }
    } catch (error) {
      message.error("Erreur réseau");
    } finally {
      setCollectionsLoading(false);
    }
  }

  async function handleCreateCollection() {
    try {
      const values = await collectionForm.validateFields();
      setCollectionCreating(true);
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
        }),
      });

      if (res.ok) {
        message.success("Collection créée");
        setCollectionModalOpen(false);
        collectionForm.resetFields();
        fetchCollections();
      } else {
        const err = await res.json().catch(() => ({}));
        message.error(err.error || "Erreur lors de la création");
      }
    } catch (error) {
      if (error?.errorFields) return;
      message.error("Erreur réseau");
    } finally {
      setCollectionCreating(false);
    }
  }

  async function handleAddBookToCollection() {
    try {
      const values = await addBookForm.validateFields();
      setAddingBook(true);
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: addBookCollectionName,
          bookId: values.bookId,
        }),
      });

      if (res.ok) {
        message.success("Livre ajouté à la collection");
        setAddBookModalOpen(false);
        setAddBookCollectionName("");
        addBookForm.resetFields();
        fetchCollections();
      } else {
        const err = await res.json().catch(() => ({}));
        message.error(err.error || "Erreur lors de l'ajout");
      }
    } catch (error) {
      if (error?.errorFields) return;
      message.error("Erreur réseau");
    } finally {
      setAddingBook(false);
    }
  }

  async function handleRemoveFromCollection(collectionId) {
    try {
      const res = await fetch("/api/collections", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: collectionId }),
      });

      if (res.ok) {
        message.success("Livre retiré de la collection");
        fetchCollections();
      } else {
        const err = await res.json().catch(() => ({}));
        message.error(err.error || "Erreur lors de la suppression");
      }
    } catch (error) {
      message.error("Erreur réseau");
    }
  }

  async function handleDeleteCollection(name) {
    try {
      const res = await fetch("/api/collections", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      if (res.ok) {
        message.success("Collection supprimée");
        fetchCollections();
      } else {
        const err = await res.json().catch(() => ({}));
        message.error(err.error || "Erreur lors de la suppression");
      }
    } catch (error) {
      message.error("Erreur réseau");
    }
  }

  async function updateBookStatus(bookId, newStatus) {
    setUpdating(true);
    try {
      const res = await fetch(`/api/books/${bookId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        message.success("Status mis à jour avec succès");
        fetchBooks();
      } else {
        message.error("Erreur lors de la mise à jour");
      }
    } catch (error) {
      message.error("Erreur réseau");
    } finally {
      setUpdating(false);
    }
  }

  function getStatusColor(status) {
    const colors = {
      draft: "default",
      submitted: "blue",
      under_review: "orange",
      accepted: "cyan",
      published: "green",
      rejected: "red",
    };
    return colors[status] || "default";
  }

  function getStatusLabel(status) {
    const labels = {
      draft: "Brouillon",
      submitted: "Soumis",
      under_review: "En révision",
      accepted: "Accepté",
      published: "Publié",
      rejected: "Refusé",
    };
    return labels[status] || status;
  }

  const statusOptions = [
    { label: "En révision", value: "under_review" },
    { label: "Accepté", value: "accepted" },
    { label: "Publié", value: "published" },
    { label: "Refusé", value: "rejected" },
  ];

  const columns = [
    {
      title: "Titre",
      dataIndex: "title",
      key: "title",
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: "Genre",
      dataIndex: "genre",
      key: "genre",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={getStatusColor(status)}>{getStatusLabel(status)}</Tag>
      ),
    },
    {
      title: "Date de soumission",
      dataIndex: "updated_at",
      key: "updated_at",
      render: (date) => date ? new Date(date).toLocaleDateString("fr-FR") : "-",
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Select
            style={{ width: 150 }}
            placeholder="Changer status"
            value={record.status}
            onChange={(value) => updateBookStatus(record.id, value)}
            options={statusOptions}
            disabled={updating}
          />
        </Space>
      ),
    },
  ];

  const collectionColumns = [
    {
      title: "Collection",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Actions",
      key: "collection_actions",
      render: (_, record) => (
        <Space>
          <Button
            onClick={() => {
              setAddBookCollectionName(record.name);
              setAddBookModalOpen(true);
            }}
          >
            Ajouter un livre
          </Button>
          <Button danger onClick={() => handleDeleteCollection(record.name)}>
            Supprimer la collection
          </Button>
        </Space>
      ),
    },
  ];

  const groupedCollections = collections.reduce((acc, item) => {
    const key = item.name || "Sans nom";
    if (!acc[key]) {
      acc[key] = { name: key, books: [] };
    }
    if (item.id_book) {
      acc[key].books.push({
        id: item.id,
        bookId: item.id_book,
        title: item.book_title,
        authorName: [item.author_firstName, item.author_name].filter(Boolean).join(" "),
      });
    }
    return acc;
  }, {});

  const collectionRows = Object.values(groupedCollections);

  const collectionBookOptions = books
    .filter((book) => ["submitted", "under_review", "accepted", "published"].includes(book.status))
    .map((book) => ({
      value: book.id,
      label: `${book.title} (${getStatusLabel(book.status)})`,
    }));

  // Statistiques
  const stats = {
    total: books.length,
    submitted: books.filter((b) => b.status === "submitted").length,
    under_review: books.filter((b) => b.status === "under_review").length,
    accepted: books.filter((b) => b.status === "accepted").length,
    published: books.filter((b) => b.status === "published").length,
    rejected: books.filter((b) => b.status === "rejected").length,
  };

  const filteredBooks =
    statusFilter === "all"
      ? books
      : books.filter((book) => book.status === statusFilter);

  if (user && user.role !== "editor" && user.role !== "admin") {
    return (
      <div style={{ padding: 24 }}>
        <Empty description="Cette page est réservée aux éditeurs" />
      </div>
    );
  }

  if (!publisher) {
    return (
      <div style={{ padding: 24 }}>
        <Empty description="Aucune maison d'édition ne vous a été assignée. Contactez un administrateur." />
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 24 }}>
        <Text style={{ color: "rgba(255,255,255,0.6)" }}>
          {new Date().toLocaleDateString("fr-FR", {
            weekday: "short",
            month: "short",
            day: "numeric",
          })}
        </Text>
        <Title level={3} style={{ color: "white", margin: 0 }}>
          Dashboard Éditeur - {publisher.publisher_name}
        </Title>
        {publisher.publisher_description && (
          <Text style={{ color: "rgba(255,255,255,0.6)" }}>
            {publisher.publisher_description}
          </Text>
        )}
      </div>

      {/* Statistiques */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card
            hoverable
            onClick={() => setStatusFilter("all")}
            style={{ cursor: "pointer", borderColor: statusFilter === "all" ? "#1890ff" : undefined }}
          >
            <Statistic title="Total" value={stats.total} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card
            hoverable
            onClick={() => setStatusFilter("submitted")}
            style={{ cursor: "pointer", borderColor: statusFilter === "submitted" ? "#1890ff" : undefined }}
          >
            <Statistic
              title="Soumis"
              value={stats.submitted}
              valueStyle={{ color: "#1890ff" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card
            hoverable
            onClick={() => setStatusFilter("under_review")}
            style={{ cursor: "pointer", borderColor: statusFilter === "under_review" ? "#1890ff" : undefined }}
          >
            <Statistic
              title="En révision"
              value={stats.under_review}
              valueStyle={{ color: "#fa8c16" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card
            hoverable
            onClick={() => setStatusFilter("accepted")}
            style={{ cursor: "pointer", borderColor: statusFilter === "accepted" ? "#1890ff" : undefined }}
          >
            <Statistic
              title="Acceptés"
              value={stats.accepted}
              valueStyle={{ color: "#13c2c2" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card
            hoverable
            onClick={() => setStatusFilter("published")}
            style={{ cursor: "pointer", borderColor: statusFilter === "published" ? "#1890ff" : undefined }}
          >
            <Statistic
              title="Publiés"
              value={stats.published}
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card
            hoverable
            onClick={() => setStatusFilter("rejected")}
            style={{ cursor: "pointer", borderColor: statusFilter === "rejected" ? "#1890ff" : undefined }}
          >
            <Statistic
              title="Refusés"
              value={stats.rejected}
              valueStyle={{ color: "#f5222d" }}
            />
          </Card>
        </Col>
      </Row>

      {/* Table des livres */}
      <Card title="Livres soumis">
        <Table
          dataSource={filteredBooks}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          locale={{
            emptyText: (
              <Empty description="Aucun livre soumis pour le moment" />
            ),
          }}
        />
      </Card>

      <Card
        title="Collections"
        style={{ marginTop: 24 }}
        extra={
          <Button type="primary" onClick={() => setCollectionModalOpen(true)}>
            Nouvelle collection
          </Button>
        }
      >
        <Table
          dataSource={collectionRows}
          columns={collectionColumns}
          rowKey="name"
          loading={collectionsLoading}
          pagination={{ pageSize: 10 }}
          expandable={{
            expandedRowRender: (record) => (
              <List
                dataSource={record.books}
                locale={{ emptyText: "Aucun livre dans cette collection" }}
                renderItem={(book) => (
                  <List.Item
                    actions={[
                      <Button
                        key="edit"
                        onClick={() => router.push(`/author/edition?bookId=${book.bookId}`)}
                      >
                        Editer
                      </Button>,
                      <Button
                        key="preview"
                        onClick={() => router.push(`/author/my-books/${book.bookId}`)}
                      >
                        Previsualiser
                      </Button>,
                      <Button
                        key="remove"
                        danger
                        onClick={() => handleRemoveFromCollection(book.id)}
                      >
                        Supprimer
                      </Button>,
                    ]}
                  >
                    <List.Item.Meta
                      title={book.title || "Sans titre"}
                      description={book.authorName || "-"}
                    />
                  </List.Item>
                )}
              />
            ),
            rowExpandable: (record) => record.books.length > 0,
          }}
          locale={{
            emptyText: (
              <Empty description="Aucune collection pour le moment" />
            ),
          }}
        />
      </Card>

      <Modal
        title="Créer une collection"
        open={collectionModalOpen}
        onCancel={() => setCollectionModalOpen(false)}
        onOk={handleCreateCollection}
        okText="Créer"
        cancelText="Annuler"
        confirmLoading={collectionCreating}
      >
        <Form form={collectionForm} layout="vertical">
          <Form.Item
            name="name"
            label="Nom de la collection"
            rules={[{ required: true, message: "Nom requis" }]}
          >
            <Input placeholder="Nom de la collection" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Ajouter un livre à "${addBookCollectionName}"`}
        open={addBookModalOpen}
        onCancel={() => {
          setAddBookModalOpen(false);
          setAddBookCollectionName("");
          addBookForm.resetFields();
        }}
        onOk={handleAddBookToCollection}
        okText="Ajouter"
        cancelText="Annuler"
        confirmLoading={addingBook}
      >
        <Form form={addBookForm} layout="vertical">
          <Form.Item
            name="bookId"
            label="Livre à ajouter"
            rules={[{ required: true, message: "Livre requis" }]}
          >
            <Select
              placeholder="Choisir un livre"
              options={collectionBookOptions}
              showSearch
              optionFilterProp="label"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
