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

jest.mock("@/DB/minigameDB", () => ({
  listMinigames: jest.fn(),
  createMinigame: jest.fn(),
  readMinigame: jest.fn(),
  updateMinigame: jest.fn(),
  deleteMinigame: jest.fn(),
}));

jest.mock("@/api/auth/me/route", () => ({
  getCurrentUser: jest.fn(),
}));

import { NextResponse } from "next/server";
import * as minigameDB from "@/DB/minigameDB";
import { getCurrentUser } from "@/api/auth/me/route";
import { GET, POST, PUT, DELETE } from "../minigames/route.js";

describe("minigames API routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("GET /api/minigames returns list", async () => {
    minigameDB.listMinigames.mockResolvedValueOnce([{ id: 1 }]);

    await GET({ url: "http://localhost/api/minigames?type=puzzle" });

    expect(minigameDB.listMinigames).toHaveBeenCalledWith({ type: "puzzle" });
    expect(NextResponse.json).toHaveBeenCalledWith([{ id: 1 }]);
  });

  test("POST /api/minigames returns 403 for non-admin", async () => {
    getCurrentUser.mockResolvedValueOnce({ role: "author" });

    await POST({ json: jest.fn() });

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "Accès refusé - Administrateur uniquement" },
      { status: 403 }
    );
  });

  test("POST /api/minigames returns 400 when missing fields", async () => {
    getCurrentUser.mockResolvedValueOnce({ role: "admin" });

    await POST({ json: jest.fn().mockResolvedValue({}) });

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "name et type sont requis" },
      { status: 400 }
    );
  });

  test("POST /api/minigames creates minigame", async () => {
    getCurrentUser.mockResolvedValueOnce({ role: "admin" });
    minigameDB.createMinigame.mockResolvedValueOnce({ id: 3 });

    await POST({ json: jest.fn().mockResolvedValue({ name: "M", type: "p" }) });

    expect(NextResponse.json).toHaveBeenCalledWith({ id: 3 }, { status: 201 });
  });

  test("PUT /api/minigames returns 400 when id missing", async () => {
    getCurrentUser.mockResolvedValueOnce({ role: "admin" });

    await PUT({ json: jest.fn().mockResolvedValue({}) });

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "id est requis" },
      { status: 400 }
    );
  });

  test("PUT /api/minigames returns 404 when missing", async () => {
    getCurrentUser.mockResolvedValueOnce({ role: "admin" });
    minigameDB.readMinigame.mockResolvedValueOnce(null);

    await PUT({ json: jest.fn().mockResolvedValue({ id: 1 }) });

    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "Mini-jeu introuvable" },
      { status: 404 }
    );
  });

  test("DELETE /api/minigames deletes minigame", async () => {
    getCurrentUser.mockResolvedValueOnce({ role: "admin" });
    minigameDB.readMinigame.mockResolvedValueOnce({ id: 1 });

    await DELETE({ url: "http://localhost/api/minigames?id=1" });

    expect(minigameDB.deleteMinigame).toHaveBeenCalledWith("1");
    expect(NextResponse.json).toHaveBeenCalledWith({ success: true });
  });
});
