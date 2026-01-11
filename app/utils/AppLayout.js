"use client";

import React, { useState } from "react";
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  BookOutlined,
  EditOutlined,
  ApartmentOutlined,
  UserAddOutlined,
  TeamOutlined,
  DashboardOutlined,
  SettingOutlined,
  ReadOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { Button, Layout, Menu, message } from "antd";
import { useRouter, usePathname } from "next/navigation";
import { colors } from "@/styles/colors";
import { useCurrentUser } from "@/store/useCurrentUser";
import { useUserStore } from "@/store/userStore";
import Image from "next/image";

const { Header, Sider, Content } = Layout;

export default function AppLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useCurrentUser();

  async function handleLogout() {
    try {
      setLoggingOut(true);
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      useUserStore.getState().clearUser();
      message.success("Déconnexion réussie");
      router.push("/login");
    } catch (e) {
      message.error("Erreur lors de la déconnexion");
    } finally {
      setLoggingOut(false);
    }
  }

  // Base menu items for all users
  const menuItems = [
    {
      key: "books",
      icon: <ReadOutlined />,
      label: "Livres",
      path: "/books",
    },
  ];

  // Author-specific menu items
  if (user?.role === "author" || user?.role === "admin") {
    menuItems.push({
      key: "my-books",
      icon: <BookOutlined />,
      label: "Mes Livres",
      path: "/author/my-books",
    });
    menuItems.push({
      key: "edition",
      icon: <EditOutlined />,
      label: "Éditer un livre",
      path: "/author/edition",
    });
    menuItems.push({
      key: "flow",
      icon: <ApartmentOutlined />,
      label: "Flux narratif",
      path: "/author/flow",
    });
  }

  // Character creator - only for authors and readers (NOT editors)
  if (user?.role === "author" || user?.role === "reader" || user?.role === "admin") {
    menuItems.push({
      key: "create-character",
      icon: <UserAddOutlined />,
      label: "Créateur de personnages",
      path: "/characters",
    });
    menuItems.push({
      key: "my-characters",
      icon: <TeamOutlined />,
      label: "Mes personnages",
      path: "/characters/gallery",
    });
  }

  // Editor-specific menu items
  if (user?.role === "editor") {
    menuItems.push({
      key: "editor-dashboard",
      icon: <DashboardOutlined />,
      label: "Dashboard Éditeur",
      path: "/editor/dashboard",
    });
    menuItems.push({
      key: "editor-edition",
      icon: <EditOutlined />,
      label: "Editer un livre",
      path: "/author/edition",
    });
    menuItems.push({
      key: "editor-flow",
      icon: <ApartmentOutlined />,
      label: "Flux narratif",
      path: "/author/flow",
    });
  }

  // Admin-specific menu items
  if (user?.role === "admin") {
    menuItems.push({
      key: "admin-users",
      icon: <TeamOutlined />,
      label: "Gestion Utilisateurs",
      path: "/admin/admin",
    });
    menuItems.push({
      key: "admin-content",
      icon: <SettingOutlined />,
      label: "Gestion Livres",
      path: "/admin/content",
    });
    menuItems.push({
      key: "author-requests",
      icon: <FileTextOutlined />,
      label: "Demandes Auteurs",
      path: "/admin/author-requests",
    });
    menuItems.push({
      key: "editor-requests",
      icon: <FileTextOutlined />,
      label: "Demandes Éditeurs",
      path: "/admin/editor-requests",
    });
  }

  function handleMenuClick(e) {
    const item = menuItems.find((i) => i.key === e.key);
    if (item?.path) router.push(item.path);
  }

  // 🔎 Déterminer quel item doit être sélectionné selon l'URL
  const itemsBySpecificity = [...menuItems].sort((a, b) => b.path.length - a.path.length);
  const matchingItem = itemsBySpecificity.find(item => pathname.startsWith(item.path));
  const selectedKey = matchingItem?.key || "";

  // Vérifier si on est sur la page de flux pour ajuster le style
  const isFlowPage = pathname.includes('/flow');

  const firstName = (user?.firstName || user?.firstname || "").trim();
  const firstInitial = firstName ? firstName[0].toUpperCase() : "";
  const displayName = user?.name
    ? `${user.name}${firstInitial ? ` ${firstInitial}.` : ""}`
    : firstName;
  const avatarUrl = user?.profileImage || user?.avatarUrl || user?.imageUrl;

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@700;800&display=swap');

        .ant-menu-dark,
        .ant-menu-dark .ant-menu-item,
        .ant-menu-dark .ant-menu-item span {
          font-family: 'Nunito', sans-serif !important;
          font-weight: 700 !important;
        }

        .ant-menu-dark .ant-menu-item-selected {
          background-color: ${colors.sidebarHover} !important;
        }

        .ant-menu-dark .ant-menu-item-selected,
        .ant-menu-dark .ant-menu-item-selected span,
        .ant-menu-dark .ant-menu-item-selected .ant-menu-title-content {
          color: ${colors.sidebarSelected} !important;
        }

        .ant-menu-dark .ant-menu-item-selected .anticon,
        .ant-menu-dark .ant-menu-item-selected .anticon svg,
        .ant-menu-dark .ant-menu-item-selected .ant-menu-item-icon,
        .ant-menu-dark .ant-menu-item-selected .ant-menu-item-icon svg {
          color: ${colors.sidebarSelected} !important;
          fill: ${colors.sidebarSelected} !important;
          stroke-width: 2 !important;
        }

        .ant-menu-dark .ant-menu-item {
          color: ${colors.sidebarText} !important;
        }

        .ant-menu-dark .ant-menu-item .anticon,
        .ant-menu-dark .ant-menu-item .anticon svg {
          color: ${colors.sidebarTextMuted} !important;
          stroke-width: 2 !important;
        }

        .ant-menu-dark .ant-menu-item:hover {
          background-color: ${colors.sidebarHover} !important;
          color: ${colors.sidebarText} !important;
        }

        .ant-menu-dark .ant-menu-item:hover .anticon,
        .ant-menu-dark .ant-menu-item:hover .anticon svg {
          color: ${colors.sidebarText} !important;
        }
      `}} />
      <Layout style={{ minHeight: "100vh" }}>
        <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        breakpoint="sm"
        onBreakpoint={(broken) => setCollapsed(broken)}
        collapsedWidth={0}
        width={250}
        style={{
          background: colors.sidebarBackground,
          position: "sticky",
          top: 0,
          height: "100vh",
        }}
      >
        <div style={{
          display: "flex",
          flexDirection: "column",
          height: "100%"
        }}>
          {/* Logo */}
          <div style={{ padding: '24px 24px 32px', display: 'flex', alignItems: 'flex-start' }}>
            <Image
              src="/logo-cipe-studio/logo_horizontal.png"
              alt="CIPE Studio"
              width={120}
              height={40}
              style={{ objectFit: 'contain' }}
            />
          </div>

          {/* Menu */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            <Menu
              theme="dark"
              style={{
                background: 'transparent',
                border: 'none',
              }}
              mode="inline"
              items={menuItems}
              onClick={handleMenuClick}
              selectedKeys={selectedKey ? [selectedKey] : []}
            />
          </div>

          {/* Section utilisateur en bas */}
          <div style={{ padding: 16, marginBottom: "40px", borderTop: "2px solid #444454", fontFamily: 'Nunito, sans-serif', fontWeight: 700 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1 }}>
              <div
                style={{
                  width: 35,
                  height: 35,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.15)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName || "Profil"}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <UserOutlined style={{ color: colors.sidebarText, fontSize: 20 }} />
                )}
              </div>
              <div style={{ color: colors.sidebarText, fontSize: 14, lineHeight: 1.2 }}>
                {displayName || "Utilisateur"}
              </div>
            </div>
            <Button
              type="text"
              icon={<LogoutOutlined style={{ fontSize: 18, color: colors.sidebarTextMuted }} />}
              onClick={handleLogout}
              loading={loggingOut}
              style={{
                padding: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            />
          </div>
        </div>
        </div>
      </Sider>

      <Layout>
        <Content
          style={{
            margin: 0,
            minHeight: 280,
            height: isFlowPage ? "100vh" : "auto",
            background: isFlowPage ? "white" : colors.primary,
            borderRadius: 0,
            overflow: isFlowPage ? "hidden" : "auto",
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
    </>
  );
}
