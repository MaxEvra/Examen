"use client";

import { useEffect, useState } from "react";
import { Card, Typography, Row, Col, Input, Progress } from "antd";
import { StarFilled, EyeOutlined, BookOutlined, SearchOutlined } from "@ant-design/icons";
import { colors, fonts } from "@/styles/colors";
import Image from "next/image";
import Link from "next/link";
import { useCurrentUser } from "@/store/useCurrentUser";

const { Title, Text } = Typography;

export default function BooksPage() {
  const [books, setBooks] = useState([]);
  const [progressList, setProgressList] = useState([]);
  const [search, setSearch] = useState("");
  const { user } = useCurrentUser();

  async function fetchData() {
    // Récupérer les livres
    const booksRes = await fetch("/api/books");
    if (booksRes.ok) {
      const allBooks = await booksRes.json();
      const filtered = filterBooksByRole(allBooks, user);

      // Si moins de 5 livres, dupliquer le premier
      let finalBooks = [...filtered];
      if (finalBooks.length > 0 && finalBooks.length < 5) {
        const firstBook = finalBooks[0];
        while (finalBooks.length < 5) {
          finalBooks.push({ ...firstBook, id: `${firstBook.id}-dup-${finalBooks.length}` });
        }
      }

      setBooks(finalBooks);
    }

    // Récupérer les progressions
    const progressRes = await fetch("/api/reading-progress");
    if (progressRes.ok) {
      const { progressList: list } = await progressRes.json();
      setProgressList(list || []);
    }
  }

  function filterBooksByRole(allBooks, user) {
    if (!user) return allBooks.filter(b => b.status === 'published');
    if (user.role === 'admin') return allBooks;
    return allBooks.filter(b => b.status === 'published');
  }

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  // Les 2 derniers livres lus (basés sur lastPlayedAt)
  const continueReadingBooks = progressList
    .sort((a, b) => new Date(b.progress_data.lastPlayedAt) - new Date(a.progress_data.lastPlayedAt))
    .slice(0, 2);

  const filteredBooks = books.filter((book) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return book.title.toLowerCase().includes(q);
  });

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        .search-input-books input::placeholder {
          color: #A3A4A9 !important;
          font-family: ${fonts.secondary} !important;
          font-weight: 600 !important;
          opacity: 1 !important;
        }
        .search-input-books input {
          color: #ffffffff !important;
        }
      `}} />
      <div style={{ background: colors.primary, minHeight: "100vh", padding: "40px 20px" }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          {/* Barre de recherche */}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 30 }}>
            <Input
              placeholder="Search book"
              className="search-input-books"
              prefix={<SearchOutlined style={{ color: "#A3A4A9", fontSize: 16, marginRight: 8 }} />}
              style={{
                width: "100%",
                maxWidth: 400,
                height: 45,
                borderRadius: 15,
                background: "#303141",
                border: "none",
                color: "white",
                fontFamily: fonts.secondary,
                fontWeight: 600,
                fontSize: 14,
                paddingLeft: 16,
                paddingRight: 16,
              }}
              styles={{
                input: {
                  background: "transparent",
                  color: "white",
                  fontFamily: fonts.secondary,
                  fontWeight: 600,
                fontSize: 14,
              }
            }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

      {/* Continue Reading */}
      {continueReadingBooks.length > 0 && (
        <div style={{ marginBottom: 40 }}>
          <Title level={4} style={{ color: "white", marginBottom: 16, fontFamily: fonts.secondary, fontWeight: 700, fontSize: 20 }}>
            Continue Reading
          </Title>
          <Row gutter={24}>
            {continueReadingBooks.map((progress) => {
              const book = books.find(b => b.id === progress.book_id);
              if (!book) return null;

              return (
                <Col key={progress.id} span={12}>
                  <Link href={`/books/${book.id}`} style={{ textDecoration: "none" }}>
                    <div style={{ display: "flex", gap: 12}}>
                      <div style={{
                        width: 100,
                        height: 130,
                        borderRadius: 12,
                        overflow: "hidden",
                        flexShrink: 0,
                        position: "relative"
                      }}>
                        <Image
                          src={book.coverurl}
                          alt={book.title}
                          fill
                          unoptimized
                          style={{ objectFit: "cover" }}
                        />
                      </div>
                      <div>
                        <Title level={5} style={{ color: "white", margin: 0, marginBottom: 4, fontFamily: fonts.secondary, fontWeight: 700, fontSize: 16 }}>
                          {book.title}
                        </Title>
                        <Text style={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>
                          {book.author_firstname} {book.author_name || "Auteur inconnu"}
                        </Text>
                      </div>
                    </div>
                  </Link>
                </Col>
              );
            })}
          </Row>
        </div>
      )}

      {/* My books */}
      <div style={{ marginBottom: 40 }}>
        <Title level={4} style={{ color: "white", marginBottom: 16, fontFamily: fonts.secondary, fontWeight: 700, fontSize: 20 }}>
          My books
        </Title>
        <Row gutter={[24, 24]}>
          {filteredBooks.map((book) => (
            <Col key={book.id} xs={24} sm={12} md={8} lg={8}>
              <BookCard book={book}/>
            </Col>
          ))}
        </Row>
      </div>
      </div>
    </div>
    </>
  );
}

function BookCard({ book}) {
  return (
    <Link href={`/books/${book.id}`} style={{ textDecoration: "none" }}>
      <div
        style={{
          width: 180,
          height: 280,
          borderRadius: 20,
          background: "none",
          border: "2px solid #4A4D71",
          padding: 12,
          display: "flex",
          flexDirection: "column",
          cursor: "pointer",
          transition: "transform 0.2s",
          margin: "0 auto",
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.02)"}
        onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
      >
        {/* Couverture */}
        <div style={{
          position: "relative",
          width: 156,
          height: 170,
          borderRadius: 12,
          overflow: "hidden",
          flexShrink: 0,
        }}>
          <Image
            src={book.coverurl}
            alt={book.title}
            fill
            unoptimized
            style={{ objectFit: "cover" }}
          />
        </div>

        {/* Infos */}
        <div style={{ marginTop: 10, marginBottom: 10, flex: 1, display: "flex", flexDirection: "column" }}>
          <Title level={5} style={{
            color: "white",
            margin: 0,
            marginBottom: 2,
            fontFamily: fonts.secondary,
            fontWeight: 700,
            fontSize: 15,
            lineHeight: 1.2
          }}>
            {book.title}
          </Title>
          <Text style={{ color: "rgba(255,255,255,0.4)", fontSize: 11, marginBottom: 8 }}>
            {book.author_firstname} {book.author_name || "Auteur inconnu"}
          </Text>
        </div>
      </div>
    </Link>
  );
}
