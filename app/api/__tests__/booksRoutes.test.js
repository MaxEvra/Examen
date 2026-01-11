const jsonResponse = () => ({
  cookies: { set: jest.fn() },
});

jest.mock("next/server", () => ({
  NextResponse: {
    json: jest.fn((body, init = {}) => ({
      ...jsonResponse(),
      body,
      status: init.status,
    })),
  },
}));

jest.mock("@/DB/bookDB", () => ({
  getAllBooks: jest.fn(),
  createBook: jest.fn(),
  readBook: jest.fn(),
  updateBook: jest.fn(),
  deleteBook: jest.fn(),
}));

jest.mock("@/DB/authorBookDB", () => ({
  assignAuthorToBook: jest.fn(),
}));

jest.mock("@/DB/bookAccessDB", () => ({
  logBookAction: jest.fn(),
  userCanEditBook: jest.fn(),
}));

jest.mock("@/DB/editorPublisherDB", () => ({
  getEditorPublisher: jest.fn(),
}));

jest.mock("@/DB/collectionDB", () => ({
  isBookInPublisherCollection: jest.fn(),
}));

jest.mock("@/api/auth/me/route", () => ({
  getCurrentUser: jest.fn(),
}));

import { NextResponse } from "next/server";
import * as bookDB from "@/DB/bookDB";
import * as authorBookDB from "@/DB/authorBookDB";
import * as editorPublisherDB from "@/DB/editorPublisherDB";
import * as collectionDB from "@/DB/collectionDB";
import { getCurrentUser } from "@/api/auth/me/route";
import { logBookAction, userCanEditBook } from "@/DB/bookAccessDB";
import { GET as listBooks, POST as createBook } from "../books/route.js";
import { GET as getBook, PUT as updateBook, DELETE as deleteBook } from "../books/[id]/route.js";

describe("books API routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/books", () => {
    test("returns 401 when unauthenticated", async () => {
      getCurrentUser.mockResolvedValueOnce(null);

      await createBook({ json: jest.fn() });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Non authentifié" },
        { status: 401 }
      );
    });

    test("creates book, assigns author, and logs action", async () => {
      const user = { id: 10, role: "author" };
      const book = { id: 99, title: "Test" };
      getCurrentUser.mockResolvedValueOnce(user);
      bookDB.createBook.mockResolvedValueOnce(book);

      const req = { json: jest.fn().mockResolvedValue({ title: "Test" }) };
      await createBook(req);

      expect(bookDB.createBook).toHaveBeenCalledWith({ title: "Test" });
      expect(authorBookDB.assignAuthorToBook).toHaveBeenCalledWith({
        authorId: 10,
        bookId: 99,
      });
      expect(logBookAction).toHaveBeenCalledWith({
        bookId: 99,
        userId: 10,
        log: "Livre créé",
      });
      expect(NextResponse.json).toHaveBeenCalledWith(book, { status: 201 });
    });
  });

  describe("GET /api/books/[id]", () => {
    test("returns 404 when book missing", async () => {
      bookDB.readBook.mockResolvedValueOnce(null);

      await getBook({}, { params: Promise.resolve({ id: "1" }) });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Book not found" },
        { status: 404 }
      );
    });

    test("returns book when found", async () => {
      const book = { id: 1, title: "OK" };
      bookDB.readBook.mockResolvedValueOnce(book);

      await getBook({}, { params: Promise.resolve({ id: "1" }) });

      expect(NextResponse.json).toHaveBeenCalledWith(book);
    });
  });

  describe("PUT /api/books/[id]", () => {
    test("returns 401 when unauthenticated", async () => {
      getCurrentUser.mockResolvedValueOnce(null);

      await updateBook({ json: jest.fn() }, { params: Promise.resolve({ id: "1" }) });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Non authentifié" },
        { status: 401 }
      );
    });

    test("updates book as admin and logs action", async () => {
      const user = { id: 1, role: "admin" };
      getCurrentUser.mockResolvedValueOnce(user);

      const req = { json: jest.fn().mockResolvedValue({ title: "New" }) };
      await updateBook(req, { params: Promise.resolve({ id: "1" }) });

      expect(bookDB.updateBook).toHaveBeenCalledWith({ id: "1", title: "New" });
      expect(logBookAction).toHaveBeenCalledWith({
        bookId: "1",
        userId: 1,
        log: "Métadonnées du livre mises à jour",
      });
      expect(NextResponse.json).toHaveBeenCalledWith({
        message: "Book updated successfully",
      });
    });

    test("returns 403 for editor without assignment", async () => {
      const user = { id: 2, role: "editor" };
      getCurrentUser.mockResolvedValueOnce(user);
      editorPublisherDB.getEditorPublisher.mockResolvedValueOnce(null);

      const req = { json: jest.fn().mockResolvedValue({ status: "submitted" }) };
      await updateBook(req, { params: Promise.resolve({ id: "1" }) });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Accès refusé" },
        { status: 403 }
      );
    });

    test("returns 400 when editor sends invalid update outside collection", async () => {
      const user = { id: 2, role: "editor" };
      getCurrentUser.mockResolvedValueOnce(user);
      editorPublisherDB.getEditorPublisher.mockResolvedValueOnce({ publisher_id: 5 });
      bookDB.readBook.mockResolvedValueOnce({ id: 1, publisher_id: 5 });
      collectionDB.isBookInPublisherCollection.mockResolvedValueOnce(false);

      const req = { json: jest.fn().mockResolvedValue({ title: "Nope" }) };
      await updateBook(req, { params: Promise.resolve({ id: "1" }) });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Seul le statut valide peut être mis à jour par un éditeur." },
        { status: 400 }
      );
    });
  });

  describe("DELETE /api/books/[id]", () => {
    test("returns 401 when unauthenticated", async () => {
      getCurrentUser.mockResolvedValueOnce(null);

      await deleteBook({}, { params: Promise.resolve({ id: "1" }) });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Non authentifié" },
        { status: 401 }
      );
    });

    test("returns 403 when user cannot edit", async () => {
      const user = { id: 3, role: "author" };
      getCurrentUser.mockResolvedValueOnce(user);
      userCanEditBook.mockResolvedValueOnce(false);

      await deleteBook({}, { params: Promise.resolve({ id: "1" }) });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Accès refusé" },
        { status: 403 }
      );
    });

    test("deletes book when authorized and logs action", async () => {
      const user = { id: 3, role: "admin" };
      getCurrentUser.mockResolvedValueOnce(user);

      await deleteBook({}, { params: Promise.resolve({ id: "1" }) });

      expect(bookDB.deleteBook).toHaveBeenCalledWith({ id: "1" });
      expect(logBookAction).toHaveBeenCalledWith({
        bookId: "1",
        userId: 3,
        log: "Livre supprimé",
      });
      expect(NextResponse.json).toHaveBeenCalledWith({
        message: "Book deleted successfully",
      });
    });
  });
});
