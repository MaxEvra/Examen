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

jest.mock("@/DB/userDB", () => ({
  getallUsers: jest.fn(),
  createUser: jest.fn(),
  readUser: jest.fn(),
  updateUser: jest.fn(),
  deleteUser: jest.fn(),
}));

jest.mock("@/DB/editorPublisherDB", () => ({
  assignEditorToPublisher: jest.fn(),
}));

jest.mock("@/utils/hashPassword.js", () => ({
  hashPassword: jest.fn(),
}));

import { NextResponse } from "next/server";
import * as userDB from "@/DB/userDB";
import * as editorPublisherDB from "@/DB/editorPublisherDB";
import { hashPassword } from "@/utils/hashPassword.js";
import { GET as listUsers, POST as createUser } from "../users/route.js";
import {
  GET as getUser,
  PATCH as updateUser,
  DELETE as deleteUser,
} from "../users/[id]/route.js";

describe("users API routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/users", () => {
    test("returns users list", async () => {
      userDB.getallUsers.mockResolvedValueOnce([{ id: 1 }]);

      await listUsers();

      expect(NextResponse.json).toHaveBeenCalledWith([{ id: 1 }]);
    });
  });

  describe("POST /api/users", () => {
    test("creates user with hashed password and default role", async () => {
      hashPassword.mockResolvedValueOnce("hashed");
      userDB.createUser.mockResolvedValueOnce({ id: 1, role: "reader" });

      await createUser({ json: jest.fn().mockResolvedValue({ password: "pw" }) });

      expect(hashPassword).toHaveBeenCalledWith("pw");
      expect(userDB.createUser).toHaveBeenCalledWith({
        password: "pw",
        hashPassword: "hashed",
        role: "reader",
      });
      expect(NextResponse.json).toHaveBeenCalledWith({ id: 1, role: "reader" }, { status: 201 });
    });

    test("assigns editor to publisher when role is editor", async () => {
      hashPassword.mockResolvedValueOnce("hashed");
      userDB.createUser.mockResolvedValueOnce({ id: 7 });

      await createUser({
        json: jest.fn().mockResolvedValue({ password: "pw", role: "editor", publisherId: 12 }),
      });

      expect(editorPublisherDB.assignEditorToPublisher).toHaveBeenCalledWith({
        editorId: 7,
        publisherId: 12,
      });
    });
  });

  describe("GET /api/users/[id]", () => {
    test("returns 404 when user missing", async () => {
      userDB.readUser.mockResolvedValueOnce(null);

      await getUser({}, { params: Promise.resolve({ id: "1" }) });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Utilisateur introuvable" },
        { status: 404 }
      );
    });

    test("returns user when found", async () => {
      userDB.readUser.mockResolvedValueOnce({ id: 1 });

      await getUser({}, { params: Promise.resolve({ id: "1" }) });

      expect(NextResponse.json).toHaveBeenCalledWith({ id: 1 });
    });

    test("returns 500 when read throws", async () => {
      userDB.readUser.mockRejectedValueOnce(new Error("db"));
      const spy = jest.spyOn(console, "error").mockImplementation(() => {});

      await getUser({}, { params: Promise.resolve({ id: "1" }) });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "db" },
        { status: 500 }
      );
      spy.mockRestore();
    });
  });

  describe("PATCH /api/users/[id]", () => {
    test("updates user and returns success message", async () => {
      await updateUser(
        { json: jest.fn().mockResolvedValue({ name: "A" }) },
        { params: Promise.resolve({ id: "1" }) }
      );

      expect(userDB.updateUser).toHaveBeenCalledWith({ id: 1, name: "A" });
      expect(NextResponse.json).toHaveBeenCalledWith({ message: "Utilisateur mis à jour" });
    });

    test("returns 500 when update throws", async () => {
      userDB.updateUser.mockRejectedValueOnce(new Error("db"));
      const spy = jest.spyOn(console, "error").mockImplementation(() => {});

      await updateUser(
        { json: jest.fn().mockResolvedValue({ name: "A" }) },
        { params: Promise.resolve({ id: "1" }) }
      );

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "db" },
        { status: 500 }
      );
      spy.mockRestore();
    });
  });

  describe("DELETE /api/users/[id]", () => {
    test("deletes user and returns success message", async () => {
      await deleteUser({}, { params: Promise.resolve({ id: "1" }) });

      expect(userDB.deleteUser).toHaveBeenCalledWith({ id: 1 });
      expect(NextResponse.json).toHaveBeenCalledWith({ message: "Utilisateur supprimé" });
    });

    test("returns 500 when delete throws", async () => {
      userDB.deleteUser.mockRejectedValueOnce(new Error("db"));
      const spy = jest.spyOn(console, "error").mockImplementation(() => {});

      await deleteUser({}, { params: Promise.resolve({ id: "1" }) });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "db" },
        { status: 500 }
      );
      spy.mockRestore();
    });
  });
});
