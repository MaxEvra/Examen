"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import { useCurrentUser } from "@/store/useCurrentUser";

const { Title, Text } = Typography;
const { TextArea } = Input;

const BOOK_STATUSES = [
  { label: "Draft", value: "draft" },
  { label: "Submitted", value: "submitted" },
  { label: "Under review", value: "under_review" },
  { label: "Accepted", value: "accepted" },
  { label: "Published", value: "published" },
  { label: "Rejected", value: "rejected" },
];

export default function AdminContentPage() {
  const { user } = useCurrentUser();

  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [collaboratorStatus, setCollaboratorStatus] = useState({});
  const [collaboratorLoading, setCollaboratorLoading] = useState({});
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [bookSearch, setBookSearch] = useState("");
  const [bookStatusFilter, setBookStatusFilter] = useState(null);
  const [editingBook, setEditingBook] = useState(null);

  const [bookForm] = Form.useForm();

  const authorOptions = useMemo(
    () =>
      users
        .filter((u) => u.role === "author" || u.role === "admin")
        .map((u) => ({
          label: `${u.firstname || ""} ${u.name || ""} (${u.email})`.trim(),
          value: u.id,
        })),
    [users]
  );

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    fetchAll();
  }, [user]);

  async function fetchAll() {
    await Promise.all([fetchBooks(), fetchUsers()]);
  }

  async function fetchBooks() {
    try {
      setLoadingBooks(true);
      const res = await fetch("/api/admin/books", { cache: "no-store" });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setBooks(data);
      if (user?.id) {
        await fetchCollaboratorStatusForBooks(data, user.id);
      }
    } catch (error) {
      message.error("Impossible de charger les livres");
    } finally {
      setLoadingBooks(false);
    }
  }

  async function fetchUsers() {
    try {
      const res = await fetch("/api/users", { cache: "no-store" });
      if (!res.ok) throw new Error();
      setUsers(await res.json());
    } catch (error) {
      message.error("Impossible de charger les utilisateurs");
    }
  }

  const filteredBooks = useMemo(() => {
    const search = bookSearch.trim().toLowerCase();
    return books.filter((book) => {
      if (bookStatusFilter && book.status !== bookStatusFilter) return false;
      if (!search) return true;
      const haystack = [
        book.title,
        book.summary,
        book.genre,
        book.author_email,
        book.author_name,
        book.author_firstname,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(search);
    });
  }, [books, bookSearch, bookStatusFilter]);

  async function fetchCollaboratorStatusForBooks(bookList, userId) {
    const bookIds = bookList.map((book) => book.id);
    if (bookIds.length === 0) return;

    const loadingMap = {};
    bookIds.forEach((id) => {
      loadingMap[id] = true;
    });
    setCollaboratorLoading((prev) => ({ ...prev, ...loadingMap }));

    try {
      const res = await fetch("/api/books/collaborators-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookIds }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      const collaboratorIds = new Set(data.bookIds || []);
      const statusMap = {};
      bookIds.forEach((id) => {
        statusMap[id] = collaboratorIds.has(id);
      });
      setCollaboratorStatus((prev) => ({ ...prev, ...statusMap }));
    } catch (error) {
      const statusMap = {};
      bookIds.forEach((id) => {
        statusMap[id] = false;
      });
      setCollaboratorStatus((prev) => ({ ...prev, ...statusMap }));
    } finally {
      const loadingDone = {};
      bookIds.forEach((id) => {
        loadingDone[id] = false;
      });
      setCollaboratorLoading((prev) => ({ ...prev, ...loadingDone }));
    }
  }

  function openBookEdit(record) {
    setEditingBook(record);
    bookForm.setFieldsValue({
      title: record.title,
      summary: record.summary,
      genre: record.genre,
      coverURL: record.coverurl || record.coverURL,
      status: record.status,
      publisher_id: record.publisher_id,
      authorId: record.author_id || undefined,
    });
  }

  async function saveBookEdit(values) {
    try {
      const payload = {
        title: values.title,
        summary: values.summary,
        genre: values.genre,
        coverURL: values.coverURL,
        status: values.status,
        publisher_id: values.publisher_id,
      };
      const res = await fetch(`/api/books/${editingBook.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error();

      if (values.authorId && values.authorId !== editingBook.author_id) {
        const authorRes = await fetch(`/api/books/${editingBook.id}/author`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ authorId: values.authorId }),
        });
        if (!authorRes.ok) throw new Error();
      }

      message.success("Livre mis a jour");
      setEditingBook(null);
      bookForm.resetFields();
      fetchBooks();
    } catch (error) {
      message.error("Erreur lors de la mise a jour du livre");
    }
  }

  function confirmDeleteBook(book) {
    Modal.confirm({
      title: "Supprimer le livre",
      content: `Confirmer la suppression de "${book.title}" ?`,
      okText: "Supprimer",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          const res = await fetch(`/api/books/${book.id}`, { method: "DELETE" });
          if (!res.ok) throw new Error();
          message.success("Livre supprime");
          fetchBooks();
        } catch (error) {
          message.error("Impossible de supprimer le livre");
        }
      },
    });
  }

  async function addSelfAsCollaborator(book) {
    if (!user) return;
    try {
      setCollaboratorLoading((prev) => ({ ...prev, [book.id]: true }));
      const res = await fetch(`/api/books/${book.id}/collaborators`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Erreur");
      }
      message.success("Acces collaborateur ajoute");
      setCollaboratorStatus((prev) => ({ ...prev, [book.id]: true }));
    } catch (error) {
      message.error(error.message || "Impossible d'ajouter l'acces");
    } finally {
      setCollaboratorLoading((prev) => ({ ...prev, [book.id]: false }));
    }
  }

  async function removeSelfAsCollaborator(book) {
    if (!user) return;
    try {
      setCollaboratorLoading((prev) => ({ ...prev, [book.id]: true }));
      const res = await fetch(`/api/books/${book.id}/collaborators`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Erreur");
      }
      message.success("Acces collaborateur retire");
      setCollaboratorStatus((prev) => ({ ...prev, [book.id]: false }));
    } catch (error) {
      message.error(error.message || "Impossible de retirer l'acces");
    } finally {
      setCollaboratorLoading((prev) => ({ ...prev, [book.id]: false }));
    }
  }

  if (!user || user.role !== "admin") {
    return (
      <div style={{ padding: 24 }}>
        <Card>
          <Text>Acces reserve aux administrateurs.</Text>
        </Card>
      </div>
    );
  }

  return (
    <main style={{ padding: 24 }}>
      <Title level={2} style={{ marginBottom: 16 }}>
        Gestion des livres
      </Title>

      <Card>
        <Space style={{ marginBottom: 16 }} wrap>
          <Input
            placeholder="Recherche titre, auteur, genre"
            value={bookSearch}
            onChange={(e) => setBookSearch(e.target.value)}
            style={{ width: 260 }}
          />
          <Select
            allowClear
            placeholder="Statut"
            value={bookStatusFilter}
            onChange={setBookStatusFilter}
            options={BOOK_STATUSES}
            style={{ width: 200 }}
          />
          <Button onClick={fetchBooks}>Rafraichir</Button>
        </Space>

        <Table
          dataSource={filteredBooks}
          pagination= {7}
          rowKey="id"
          scroll={{ x: "max-content" }}
          loading={loadingBooks}
          columns={[
            { title: "ID", dataIndex: "id", width: 80 },
            { title: "Titre", dataIndex: "title" },
            {
              title: "Auteur",
              render: (_, record) =>
                record.author_email ? (
                  <span>
                    {record.author_firstname || ""} {record.author_name || ""}
                    <br />
                    <Text type="secondary">{record.author_email}</Text>
                  </span>
                ) : (
                  <Text type="secondary">Non assigne</Text>
                ),
            },
            {
              title: "Statut",
              dataIndex: "status",
              render: (value) => <Tag>{value}</Tag>,
            },
            {
              title: "Actions",
              render: (_, record) => (
                <Space>
                  <Button onClick={() => openBookEdit(record)}>Editer</Button>
                  {collaboratorStatus[record.id] ? (
                    <Button
                      loading={collaboratorLoading[record.id]}
                      onClick={() => removeSelfAsCollaborator(record)}
                    >
                      Retirer mon acces
                    </Button>
                  ) : (
                    <Button
                      loading={collaboratorLoading[record.id]}
                      onClick={() => addSelfAsCollaborator(record)}
                    >
                      M'ajouter comme collaborateur
                    </Button>
                  )}
                  <Button danger onClick={() => confirmDeleteBook(record)}>
                    Supprimer
                  </Button>
                </Space>
              ),
            },
          ]}
        />
      </Card>

      <Modal
        title="Modifier le livre"
        open={!!editingBook}
        onCancel={() => {
          setEditingBook(null);
          bookForm.resetFields();
        }}
        onOk={() => bookForm.submit()}
        okText="Sauvegarder"
      >
        <Form form={bookForm} layout="vertical" onFinish={saveBookEdit}>
          <Form.Item name="title" label="Titre" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="summary" label="Resume">
            <TextArea rows={3} />
          </Form.Item>
          <Form.Item name="genre" label="Genre">
            <Input />
          </Form.Item>
          <Form.Item name="coverURL" label="Cover URL">
            <Input />
          </Form.Item>
          <Form.Item name="status" label="Statut">
            <Select options={BOOK_STATUSES} />
          </Form.Item>
          <Form.Item name="publisher_id" label="Publisher ID">
            <InputNumber style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="authorId" label="Reassigner auteur">
            <Select allowClear options={authorOptions} />
          </Form.Item>
        </Form>
      </Modal>
    </main>
  );
}
