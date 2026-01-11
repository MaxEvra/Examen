"use client";
import { Form, Input, Modal, Select } from "antd";
import { useEffect, useState } from "react";

export default function NewBookModal({ open, onCancel, form, onSubmit }) {
  const [publishers, setPublishers] = useState([]);
  const [loadingPublishers, setLoadingPublishers] = useState(false);

  useEffect(() => {
    if (open) {
      fetchPublishers();
    }
  }, [open]);

  const fetchPublishers = async () => {
    setLoadingPublishers(true);
    try {
      const res = await fetch("/api/publishers");
      const data = await res.json();
      setPublishers(data);
    } catch (error) {
      console.error("Error fetching publishers:", error);
    } finally {
      setLoadingPublishers(false);
    }
  };

  return (
    <Modal title="Créer un livre" open={open} onCancel={onCancel} onOk={() => form.submit()} okText="Créer">
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        <Form.Item name="title" label="Titre" rules={[{ required: true, message: "Titre requis" }]}>
          <Input />
        </Form.Item>
        <Form.Item name="summary" label="Résumé" rules={[{ required: true, message: "Résumé requis" }]}>
          <Input.TextArea rows={3} />
        </Form.Item>
        <Form.Item name="genre" label="Genre" rules={[{ required: true, message: "Genre requis" }]}>
          <Input />
        </Form.Item>
        <Form.Item name="coverURL" label="URL de couverture" rules={[{ required: true, message: "URL requise" }]}>
          <Input placeholder="/covers/cover_foret_murmures.jpg" />
        </Form.Item>
        <Form.Item name="publisher_id" label="Maison d'édition (optionnel)">
          <Select
            placeholder="Sélectionner une maison d'édition"
            loading={loadingPublishers}
            allowClear
            options={publishers.map((p) => ({
              label: p.name,
              value: p.id,
            }))}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
