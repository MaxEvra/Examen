// app/layout.js
import "./globals.css";
import "antd/dist/reset.css";
import { montserrat, nunito } from "./styles/fonts";

export const metadata = {
  title: "Cipe Studio",
  description: "Application interactive d'histoires",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${montserrat.variable} ${nunito.variable}`}>
      <body className="bg-gray-50 text-gray-900">{children}</body>
    </html>
  );
}
