"use client";

import { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export const themes = {
  light: {
    background: "#ffffff",
    surface: "#f5f5f5",
    surfaceCard: "#ffffff",
    text: "#000000",
    textSecondary: "#666666",
    border: "#d9d9d9",
    primary: "#1890ff",
    hover: "#f0f0f0",
  },
  dark: {
    background: "#141414",
    surface: "#1f1f1f",
    surfaceCard: "#262626",
    text: "#ffffff",
    textSecondary: "#a0a0a0",
    border: "#434343",
    primary: "#177ddc",
    hover: "#2a2a2a",
  },
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    // Récupérer le thème depuis le localStorage
    const savedTheme = localStorage.getItem("admin-theme");
    if (savedTheme && (savedTheme === "light" || savedTheme === "dark")) {
      setTheme(savedTheme);
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("admin-theme", newTheme);
  };

  const currentTheme = themes[theme];

  return (
    <ThemeContext.Provider value={{ theme, currentTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
