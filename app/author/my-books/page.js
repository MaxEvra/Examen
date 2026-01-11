"use client";

import { useEffect, useState } from "react";
import { Card, Typography, Row, Col, Button, Space, Tag, message, Modal, Empty, Form, Input, Select, List, Divider } from "antd";
import { EditOutlined, SendOutlined, PlusOutlined, EyeOutlined, FileTextOutlined, NodeIndexOutlined, TeamOutlined } from "@ant-design/icons";
import { colors } from "@/styles/colors";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/store/useCurrentUser";

const { Title, Text } = Typography;
const { TextArea } = Input;

export default function MyBooksPage() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareLogsOnly, setShareLogsOnly] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [creating, setCreating] = useState(false);
  const [collaborators, setCollaborators] = useState([]);
  const [collaboratorsLoading, setCollaboratorsLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [addingCollaborator, setAddingCollaborator] = useState(false);
  const [removingCollaboratorId, setRemovingCollaboratorId] = useState(null);
  const [publishers, setPublishers] = useState([]);
  const [publishersLoading, setPublishersLoading] = useState(true);
  const [submitPublisherId, setSubmitPublisherId] = useState(null);
  const router = useRouter();
  const { user } = useCurrentUser();
  const [form] = Form.useForm();
  const [createForm] = Form.useForm();
  const [shareForm] = Form.useForm();

  useEffect(() => {
    if (user?.role === "author" || user?.role === "admin") {
      fetchMyBooks();
    }
  }, [user]);

  useEffect(() => {
    let isMounted = true;

    async function fetchPublishers() {
      try {
        const res = await fetch("/api/publishers", { cache: "no-store" });
        if (!res.ok) {
          throw new Error("Erreur lors du chargement des maisons d'édition");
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

    fetchPublishers();

    return () => {
      isMounted = false;
    };
  }, []);

  async function fetchMyBooks() {
    setLoading(true);
    try {
      const res = await fetch("/api/authors/me/books");
      if (res.ok) {
        setBooks(await res.json());
      } else {
        message.error("Erreur lors du chargement de vos livres");
      }
    } catch (error) {
      message.error("Erreur réseau");
    } finally {
      setLoading(false);
    }
  }

  async function fetchCollaborators(bookId) {
    setCollaboratorsLoading(true);
    try {
      const res = await fetch(`/api/books/${bookId}/collaborators`);
      if (res.ok) {
        setCollaborators(await res.json());
      } else {
        message.error("Impossible de charger les collaborateurs");
      }
    } catch (error) {
      message.error("Erreur rÇ¸seau");
    } finally {
      setCollaboratorsLoading(false);
    }
  }

  async function fetchLogs(bookId) {
    setLogsLoading(true);
    try {
      const res = await fetch(`/api/books/${bookId}/booksLogs`);
      if (res.ok) {
        setLogs(await res.json());
      } else {
        message.error("Impossible de charger les logs");
      }
    } catch (error) {
      message.error("Erreur rÇ¸seau");
    } finally {
      setLogsLoading(false);
    }
  }

  function openEditModal(book) {
    setSelectedBook(book);
    form.setFieldsValue({
      title: book.title,
      summary: book.summary,
      genre: book.genre,
      coverURL: book.coverurl,
    });
    setEditModalOpen(true);
  }

  function openCreateModal() {
    createForm.resetFields();
    setCreateModalOpen(true);
  }

  function openSubmitModal(book) {
    setSelectedBook(book);
    setSubmitPublisherId(book.publisher_id || null);
    setSubmitModalOpen(true);
  }

  function openShareModal(book, logsOnly = false) {
    setSelectedBook(book);
    setShareLogsOnly(logsOnly);
    setShareModalOpen(true);
    if (!logsOnly) {
      shareForm.resetFields();
    }
    if (!logsOnly && (book.is_owner || user?.role === "admin")) {
      fetchCollaborators(book.id);
    } else {
      setCollaborators([]);
    }
    if (logsOnly) {
      fetchLogs(book.id);
    } else {
      setLogs([]);
    }
  }

  async function handleAddCollaborator() {
    if (!selectedBook) return;
    try {
      const values = await shareForm.validateFields();
      setAddingCollaborator(true);
      const res = await fetch(`/api/books/${selectedBook.id}/collaborators`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userEmail: values.email,
        }),
      });
      if (res.ok) {
        message.success("Acces partage");
        shareForm.resetFields();
        fetchCollaborators(selectedBook.id);
        fetchLogs(selectedBook.id);
      } else {
        const err = await res.json();
        message.error(err.error || "Impossible d'ajouter le collaborateur");
      }
    } catch (error) {
      if (error?.errorFields) return;
      message.error("Erreur rÇ¸seau");
    } finally {
      setAddingCollaborator(false);
    }
  }

  async function handleRemoveCollaborator(userId) {
    if (!selectedBook) return;
    try {
      setRemovingCollaboratorId(userId);
      const res = await fetch(`/api/books/${selectedBook.id}/collaborators`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (res.ok) {
        message.success("Collaborateur retire");
        fetchCollaborators(selectedBook.id);
        fetchLogs(selectedBook.id);
      } else {
        const err = await res.json();
        message.error(err.error || "Impossible de retirer le collaborateur");
      }
    } catch (error) {
      message.error("Erreur rÇ¸seau");
    } finally {
      setRemovingCollaboratorId(null);
    }
  }

  async function handleUpdateBook() {
    try {
      const values = await form.validateFields();
      setUpdating(true);

      const res = await fetch(`/api/books/${selectedBook.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: values.title,
          summary: values.summary,
          genre: values.genre,
          coverURL: values.coverURL,
        }),
      });

      if (res.ok) {
        message.success("Livre mis à jour avec succès!");
        setEditModalOpen(false);
        fetchMyBooks();
      } else {
        message.error("Erreur lors de la mise à jour");
      }
    } catch (error) {
      console.error("Validation error:", error);
    } finally {
      setUpdating(false);
    }
  }

  async function handleCreateBook() {
    try {
      const values = await createForm.validateFields();
      setCreating(true);

      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: values.title,
          summary: values.summary,
          genre: values.genre,
          coverURL: values.coverURL,
        }),
      });

      if (res.ok) {
        message.success("Livre créé avec succès!");
        setCreateModalOpen(false);
        fetchMyBooks();
      } else {
        message.error("Erreur lors de la création");
      }
    } catch (error) {
      console.error("Validation error:", error);
    } finally {
      setCreating(false);
    }
  }

  async function handleSubmit() {
    if (!submitPublisherId) {
      message.error("Veuillez choisir une maison d'édition");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/books/${selectedBook.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publisher_id: submitPublisherId,
          status: "submitted",
        }),
      });

      if (res.ok) {
        const selectedPublisher = publishers.find((publisher) => publisher.id === submitPublisherId);
        const publisherName = selectedPublisher?.name || "la maison d'édition";
        message.success(`Livre soumis avec succès à ${publisherName}!`);
        setSubmitModalOpen(false);
        fetchMyBooks();
      } else {
        message.error("Erreur lors de la soumission");
      }
    } catch (error) {
      message.error("Erreur réseau");
    } finally {
      setSubmitting(false);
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

  if (user && user.role !== "author" && user.role !== "admin") {
    return (
      <div style={{ padding: 24 }}>
        <Empty description="Cette page est réservée aux auteurs" />
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <div
        style={{
          marginBottom: 24,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div>
          <Text style={{ color: "rgba(255,255,255,0.6)" }}>
            {new Date().toLocaleDateString("fr-FR", {
              weekday: "short",
              month: "short",
              day: "numeric",
            })}
          </Text>
          <Title level={3} style={{ color: "white", margin: 0 }}>
            Mes Livres
          </Title>
        </div>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={openCreateModal}
          size="large"
        >
          Créer un nouveau livre
        </Button>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 40 }}>
          <Text style={{ color: "white" }}>Chargement...</Text>
        </div>
      ) : books.length === 0 ? (
        <Empty
          description={
            <Text style={{ color: "rgba(255,255,255,0.6)" }}>
              Vous n'avez pas encore créé de livre
            </Text>
          }
        />
      ) : (
        <Row gutter={[16, 16]}>
          {books.map((book) => (
            <Col xs={24} sm={12} md={8} lg={6} xl={4} key={book.id}>
              <Card
                hoverable
                style={{
                  borderRadius: 20,
                  background: colors.third,
                  overflow: "hidden",
                  border: "1px solid rgba(255,255,255,0.1)",
                  height: "100%",
                }}
                styles={{ body: { padding: 0 } }}
              >
                {/* Couverture */}
                <div
                  style={{
                    position: "relative",
                    aspectRatio: "790 / 1024",
                    width: "100%",
                    overflow: "hidden",
                  }}
                >
                  <Image
                    src={book.coverurl}
                    alt={book.title}
                    fill
                    unoptimized
                    style={{ objectFit: "cover" }}
                  />

                  {/* Icône crayon pour éditer le livre */}
                  <Button
                    type="primary"
                    shape="circle"
                    icon={<EditOutlined />}
                    size="small"
                    onClick={() => openEditModal(book)}
                    style={{
                      position: "absolute",
                      top: 10,
                      left: 10,
                      boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
                    }}
                  />

                  {/* Status badge */}
                  <Tag
                    color={getStatusColor(book.status)}
                    style={{
                      position: "absolute",
                      top: 10,
                      right: 10,
                      borderRadius: 6,
                    }}
                  >
                    {getStatusLabel(book.status)}
                  </Tag>

                </div>

                {/* Actions */}
                <div style={{ padding: 16 }}>
                  <div style={{ marginBottom: 12 }}>
                    <Title level={5} style={{ margin: 0, marginBottom: 4 , color: "white"}}>
                      {book.title}
                    </Title>
                    <Text style={{ color: "rgba(255,255,255,0.6)", fontSize: 12 }}>
                      {book.genre}
                    </Text>
                    {!book.is_owner && (
                      <div style={{ marginTop: 4 }}>
                        <Tag color="purple">Collaborateur ({book.collaborator_permission || "edit"})</Tag>
                      </div>
                    )}
                  </div>

                  <Space direction="vertical" style={{ width: "100%" }} size="small">
                    <Button
                      icon={<FileTextOutlined />}
                      block
                      onClick={() => router.push(`/author/edition?bookId=${book.id}`)}
                    >
                      Éditer les scènes
                    </Button>

                    <Button
                      icon={<NodeIndexOutlined />}
                      block
                      onClick={() => router.push(`/author/flow?bookId=${book.id}`)}
                    >
                      Éditer le flux
                    </Button>

                    <Button
                      icon={<EyeOutlined />}
                      block
                      onClick={() => openShareModal(book, true)}
                    >
                      Voir les logs
                    </Button>

                    {(book.is_owner || user?.role === "admin") && (
                      <Button
                        icon={<TeamOutlined />}
                        block
                        onClick={() => openShareModal(book)}
                      >
                        Partager l'edition
                      </Button>
                    )}

                    <Button
                      type="primary"
                      icon={<EyeOutlined />}
                      block
                      onClick={() => router.push(`/author/my-books/${book.id}`)}
                    >
                      Prévisualiser
                    </Button>

                    {(book.status === "draft" || book.status === "rejected") && (
                      <Button
                        icon={<SendOutlined />}
                        block
                        onClick={() => openSubmitModal(book)}
                      >
                        Soumettre
                      </Button>
                    )}
                  </Space>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Modal d'édition du livre */}
      <Modal
        title={
          <Space>
            <EditOutlined />
            <span>Éditer le livre</span>
          </Space>
        }
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        onOk={handleUpdateBook}
        okText="Enregistrer"
        cancelText="Annuler"
        confirmLoading={updating}
        width={600}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 24 }}>
          <Form.Item
            name="title"
            label="Titre"
            rules={[{ required: true, message: "Le titre est requis" }]}
          >
            <Input placeholder="Titre du livre" />
          </Form.Item>

          <Form.Item
            name="summary"
            label="Résumé"
            rules={[{ required: true, message: "Le résumé est requis" }]}
          >
            <TextArea
              rows={4}
              placeholder="Résumé du livre"
              maxLength={500}
              showCount
            />
          </Form.Item>

          <Form.Item
            name="genre"
            label="Genre"
            rules={[{ required: true, message: "Le genre est requis" }]}
          >
            <Select placeholder="Sélectionner un genre">
              <Select.Option value="Fantasy">Fantasy</Select.Option>
              <Select.Option value="Science Fiction">Science Fiction</Select.Option>
              <Select.Option value="Mystery">Mystery</Select.Option>
              <Select.Option value="Medieval Adventure">Medieval Adventure</Select.Option>
              <Select.Option value="Cyberpunk">Cyberpunk</Select.Option>
              <Select.Option value="Children Story">Children Story</Select.Option>
              <Select.Option value="Romance">Romance</Select.Option>
              <Select.Option value="Horror">Horror</Select.Option>
              <Select.Option value="Thriller">Thriller</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="coverURL"
            label="URL de la couverture"
            rules={[{ required: true, message: "L'URL de la couverture est requise" }]}
          >
            <Input placeholder="https://example.com/cover.jpg" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal de création de livre */}
      <Modal
        title={
          <Space>
            <PlusOutlined />
            <span>Créer un nouveau livre</span>
          </Space>
        }
        open={createModalOpen}
        onCancel={() => setCreateModalOpen(false)}
        onOk={handleCreateBook}
        okText="Créer"
        cancelText="Annuler"
        confirmLoading={creating}
        width={600}
      >
        <Form form={createForm} layout="vertical" style={{ marginTop: 24 }}>
          <Form.Item
            name="title"
            label="Titre"
            rules={[{ required: true, message: "Le titre est requis" }]}
          >
            <Input placeholder="Titre du livre" />
          </Form.Item>

          <Form.Item
            name="summary"
            label="Résumé"
            rules={[{ required: true, message: "Le résumé est requis" }]}
          >
            <TextArea
              rows={4}
              placeholder="Résumé du livre"
              maxLength={500}
              showCount
            />
          </Form.Item>

          <Form.Item
            name="genre"
            label="Genre"
            rules={[{ required: true, message: "Le genre est requis" }]}
          >
            <Select placeholder="Sélectionner un genre">
              <Select.Option value="Fantasy">Fantasy</Select.Option>
              <Select.Option value="Science Fiction">Science Fiction</Select.Option>
              <Select.Option value="Mystery">Mystery</Select.Option>
              <Select.Option value="Medieval Adventure">Medieval Adventure</Select.Option>
              <Select.Option value="Cyberpunk">Cyberpunk</Select.Option>
              <Select.Option value="Children Story">Children Story</Select.Option>
              <Select.Option value="Romance">Romance</Select.Option>
              <Select.Option value="Horror">Horror</Select.Option>
              <Select.Option value="Thriller">Thriller</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="coverURL"
            label="URL de la couverture"
            rules={[{ required: true, message: "L'URL de la couverture est requise" }]}
          >
            <Input placeholder="https://example.com/cover.jpg" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal de partage et logs */}
      <Modal
        title={
          <Space>
            <TeamOutlined />
            <span>{shareLogsOnly ? "Journal d'activité" : "Partager l'edition"}</span>
          </Space>
        }
        open={shareModalOpen}
        onCancel={() => setShareModalOpen(false)}
        footer={null}
        width={720}
      >
        <Space direction="vertical" size="large" style={{ width: "100%" }}>
          {!shareLogsOnly && (selectedBook?.is_owner || user?.role === "admin") && (
            <>
              <div>
                <Text type="secondary">Ajouter un collaborateur</Text>
                <Form
                  form={shareForm}
                  layout="vertical"
                  style={{ marginTop: 12 }}
                  onFinish={handleAddCollaborator}
                >
                  <Form.Item
                    name="email"
                    label="Email de l'auteur"
                    rules={[
                      { required: true, message: "Email requis" },
                      { type: "email", message: "Format d'email invalide" },
                    ]}
                  >
                    <Input placeholder="auteur@example.com" />
                  </Form.Item>
                  <Button type="primary" htmlType="submit" loading={addingCollaborator} block>
                    Partager
                  </Button>
                </Form>
              </div>

              <Divider />

              <div>
                <Text strong>Collaborateurs actuels</Text>
                <List
                  loading={collaboratorsLoading}
                  dataSource={collaborators}
                  locale={{ emptyText: "Aucun collaborateur pour l'instant" }}
                  style={{ marginTop: 12 }}
                  renderItem={(collab) => (
                    <List.Item
                      actions={[
                        <Button
                          danger
                          size="small"
                          loading={removingCollaboratorId === collab.id_user}
                          onClick={() => handleRemoveCollaborator(collab.id_user)}
                        >
                          Retirer
                        </Button>,
                      ]}
                    >
                      <List.Item.Meta
                        title={`${collab.firstname} ${collab.name} (${collab.email})`}
                        description={`Permission: ${collab.permission === "edit" ? "Édition" : "Lecture seule"}`}
                      />
                    </List.Item>
                  )}
                />
              </div>
            </>
          )}

          {shareLogsOnly && (
            <div>
              <Text strong>Journal d'activité</Text>
              <List
                loading={logsLoading}
                dataSource={logs}
                locale={{ emptyText: "Aucune action encore" }}
                style={{ marginTop: 12 }}
                renderItem={(log) => (
                  <List.Item>
                    <List.Item.Meta
                      title={log.log}
                      description={`${log.firstname} ${log.name} • ${new Date(log.created_at).toLocaleString("fr-FR")}`}
                    />
                  </List.Item>
                )}
              />
            </div>
          )}
        </Space>
      </Modal>

      {/* Modal de soumission */}
      <Modal
        title="Soumettre le livre à une maison d'édition"
        open={submitModalOpen}
        onCancel={() => setSubmitModalOpen(false)}
        onOk={handleSubmit}
        okText="Soumettre"
        cancelText="Annuler"
        confirmLoading={submitting}
      >
        <div style={{ marginTop: 16 }}>
          <Text>
            Choisissez la maison d'édition qui doit valider "<strong>{selectedBook?.title}</strong>".
          </Text>
          <div style={{ marginTop: 16 }}>
            <Select
              placeholder="Sélectionnez une maison d'édition"
              size="large"
              loading={publishersLoading}
              disabled={publishersLoading || publishers.length === 0}
              value={submitPublisherId ?? undefined}
              onChange={(value) => setSubmitPublisherId(value)}
              options={publishers.map((publisher) => ({
                value: publisher.id,
                label: publisher.name,
              }))}
              style={{ width: "100%" }}
            />
          </div>
          <div style={{ marginTop: 16, padding: 12, background: "#f0f0f0", borderRadius: 8 }}>
            <Text type="secondary">
              Une fois soumis, votre livre sera examiné par nos éditeurs.
              Vous recevrez une notification dès qu'une décision sera prise.
            </Text>
          </div>
        </div>
      </Modal>
    </div>
  );
}
