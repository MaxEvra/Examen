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

jest.mock("@/DB/bookAccessDB", () => ({
  addCollaborator: jest.fn(),
  listCollaborators: jest.fn(),
  logBookAction: jest.fn(),
  removeCollaborator: jest.fn(),
  userCanEditBook: jest.fn(),
  listUserCollaborationsForBooks: jest.fn(),
  getBookLogs: jest.fn(),
  userHasBookAccess: jest.fn(),
}));

jest.mock("@/DB/authorBookDB", () => ({
  getBookAuthor: jest.fn(),
  assignAuthorToBook: jest.fn(),
}));

jest.mock("@/DB/userDB", () => ({
  readUserByEmail: jest.fn(),
  readUser: jest.fn(),
}));

jest.mock("@/DB/database", () => ({
  query: jest.fn(),
}));

jest.mock("@/api/auth/me/route", () => ({
  getCurrentUser: jest.fn(),
}));

import { NextResponse } from "next/server";
import {
  addCollaborator,
  listCollaborators,
  logBookAction,
  removeCollaborator,
  userCanEditBook,
  listUserCollaborationsForBooks,
  getBookLogs,
  userHasBookAccess,
} from "@/DB/bookAccessDB";
import { getBookAuthor, assignAuthorToBook } from "@/DB/authorBookDB";
import { readUser, readUserByEmail } from "@/DB/userDB";
import { query } from "@/DB/database";
import { getCurrentUser } from "@/api/auth/me/route";
import { GET as listCollabs, POST as addCollab, DELETE as removeCollab } from "../books/[id]/collaborators/route.js";
import { POST as collabStatus } from "../books/collaborators-status/route.js";
import { GET as getStoryFlow, PUT as updateStoryFlow } from "../books/[id]/story-flow/route.js";
import { GET as getBookLogsRoute } from "../books/[id]/booksLogs/route.js";
import { PUT as reassignAuthor } from "../books/[id]/author/route.js";

describe("books subroutes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("GET collaborators returns 401 when unauthenticated", async () => {
    getCurrentUser.mockResolvedValueOnce(null);

    await listCollabs({}, { params: Promise.resolve({ id: "1" }) });

    expect(NextResponse.json).toHaveBeenCalledWith({ error: "Unauthorized" }, { status: 401 });
  });

  test("GET collaborators returns list when authorized", async () => {
    getCurrentUser.mockResolvedValueOnce({ id: 1, role: "admin" });
    listCollaborators.mockResolvedValueOnce([{ id: 2 }]);

    await listCollabs({}, { params: Promise.resolve({ id: "1" }) });

    expect(NextResponse.json).toHaveBeenCalledWith([{ id: 2 }]);
  });

  test("POST collaborators returns 404 when user missing", async () => {
    getCurrentUser.mockResolvedValueOnce({ id: 1, role: "admin" });
    readUser.mockResolvedValueOnce(null);

    await addCollab(
      { json: jest.fn().mockResolvedValue({ userId: 2 }) },
      { params: Promise.resolve({ id: "1" }) }
    );

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "Utilisateur introuvable" },
      { status: 404 }
    );
  });

  test("DELETE collaborators removes collaborator", async () => {
    getCurrentUser.mockResolvedValueOnce({ id: 1, role: "admin" });

    await removeCollab(
      { json: jest.fn().mockResolvedValue({ userId: 2 }) },
      { params: Promise.resolve({ id: "1" }) }
    );

    expect(removeCollaborator).toHaveBeenCalledWith({ bookId: "1", userId: 2 });
    expect(NextResponse.json).toHaveBeenCalledWith({ message: "Collaborateur supprimé" });
  });

  test("POST collaborators-status returns 400 when bookIds invalid", async () => {
    getCurrentUser.mockResolvedValueOnce({ id: 1 });

    await collabStatus({ json: jest.fn().mockResolvedValue({}) });

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "bookIds requis" },
      { status: 400 }
    );
  });

  test("POST collaborators-status returns bookIds", async () => {
    getCurrentUser.mockResolvedValueOnce({ id: 1 });
    listUserCollaborationsForBooks.mockResolvedValueOnce([{ id_book: 3 }]);

    await collabStatus({ json: jest.fn().mockResolvedValue({ bookIds: [3] }) });

    expect(NextResponse.json).toHaveBeenCalledWith({ bookIds: [3] });
  });

  test("GET story-flow returns 404 when missing", async () => {
    query.mockResolvedValueOnce({ rows: [] });

    await getStoryFlow({}, { params: Promise.resolve({ id: "1" }) });

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "Livre non trouvé" },
      { status: 404 }
    );
  });

  test("PUT story-flow returns 401 when unauthenticated", async () => {
    getCurrentUser.mockResolvedValueOnce(null);

    await updateStoryFlow(
      { json: jest.fn().mockResolvedValue({ storyFlow: {} }) },
      { params: Promise.resolve({ id: "1" }) }
    );

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "Non authentifié" },
      { status: 401 }
    );
  });

  test("GET booksLogs returns 403 when no access", async () => {
    getCurrentUser.mockResolvedValueOnce({ id: 1, role: "author" });
    userHasBookAccess.mockResolvedValueOnce(false);

    await getBookLogsRoute({}, { params: Promise.resolve({ id: "1" }) });

    expect(NextResponse.json).toHaveBeenCalledWith({ error: "Forbidden" }, { status: 403 });
  });

  test("PUT reassign author returns 400 when authorId missing", async () => {
    getCurrentUser.mockResolvedValueOnce({ role: "admin" });

    await reassignAuthor(
      { json: jest.fn().mockResolvedValue({}) },
      { params: Promise.resolve({ id: "1" }) }
    );

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "authorId requis" },
      { status: 400 }
    );
  });
});
