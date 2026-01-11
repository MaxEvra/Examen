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

jest.mock("@/DB/characterDB", () => ({
  createUserCharacter: jest.fn(),
  readUserCharacters: jest.fn(),
  readUserCharacterById: jest.fn(),
  updateUserCharacter: jest.fn(),
  deleteUserCharacter: jest.fn(),
}));

jest.mock("@/api/auth/me/route", () => ({
  getCurrentUser: jest.fn(),
}));

import { NextResponse } from "next/server";
import * as characterDB from "@/DB/characterDB";
import { getCurrentUser } from "@/api/auth/me/route";
import { GET as listCharacters, POST as createCharacter } from "../characters/route.js";
import { GET as getCharacter, PUT as updateCharacter, DELETE as deleteCharacter } from "../characters/[id]/route.js";

describe("characters API routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/characters", () => {
    test("returns 401 when unauthenticated", async () => {
      getCurrentUser.mockResolvedValueOnce(null);

      await listCharacters({});

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Non authentifie" },
        { status: 401 }
      );
    });

    test("returns characters for user", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 1 });
      characterDB.readUserCharacters.mockResolvedValueOnce([{ id: 1 }]);

      await listCharacters({});

      expect(NextResponse.json).toHaveBeenCalledWith([{ id: 1 }], { status: 200 });
    });
  });

  describe("POST /api/characters", () => {
    test("returns 401 when unauthenticated", async () => {
      getCurrentUser.mockResolvedValueOnce(null);

      await createCharacter({ json: jest.fn() });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Non authentifie" },
        { status: 401 }
      );
    });

    test("returns 400 when JSON parsing fails", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 1 });
      const req = { json: jest.fn().mockRejectedValue(new Error("bad")) };

      await createCharacter(req);

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Format de donnees invalide." },
        { status: 400 }
      );
    });

    test("creates character when data is valid", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 1 });
      characterDB.createUserCharacter.mockResolvedValueOnce({ id: 10 });
      const req = {
        json: jest.fn().mockResolvedValue({
          name: "A",
          skinIndex: 0,
          shirtIndex: 0,
          pantsIndex: 0,
          eyeIndex: 0,
          mouthIndex: 0,
          hairIndex: 0,
        }),
      };

      await createCharacter(req);

      expect(characterDB.createUserCharacter).toHaveBeenCalled();
      expect(NextResponse.json).toHaveBeenCalledWith({ id: 10 }, { status: 201 });
    });
  });

  describe("GET /api/characters/[id]", () => {
    test("returns 404 when not owned", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 1 });
      characterDB.readUserCharacterById.mockResolvedValueOnce({ id: 2, user_id: 99 });

      await getCharacter({}, { params: Promise.resolve({ id: "2" }) });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Personnage non trouve ou acces refuse" },
        { status: 404 }
      );
    });
  });

  describe("PUT /api/characters/[id]", () => {
    test("updates character when owned", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 1 });
      characterDB.readUserCharacterById.mockResolvedValueOnce({ id: 2, user_id: 1 });
      const req = {
        json: jest.fn().mockResolvedValue({
          name: "A",
          skinIndex: 0,
          shirtIndex: 0,
          pantsIndex: 0,
          eyeIndex: 0,
          mouthIndex: 0,
          hairIndex: 0,
        }),
      };

      await updateCharacter(req, { params: Promise.resolve({ id: "2" }) });

      expect(characterDB.updateUserCharacter).toHaveBeenCalled();
      expect(NextResponse.json).toHaveBeenCalledWith(
        { message: "Personnage mis a jour" },
        { status: 200 }
      );
    });
  });

  describe("DELETE /api/characters/[id]", () => {
    test("deletes character when owned", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 1 });
      characterDB.readUserCharacterById.mockResolvedValueOnce({ id: 2, user_id: 1 });

      await deleteCharacter({}, { params: Promise.resolve({ id: "2" }) });

      expect(characterDB.deleteUserCharacter).toHaveBeenCalledWith(2);
      expect(NextResponse.json).toHaveBeenCalledWith(
        { message: "Personnage supprime" },
        { status: 200 }
      );
    });
  });
});
