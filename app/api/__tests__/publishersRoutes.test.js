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

jest.mock("@/DB/publisherDB", () => ({
  getAllPublishers: jest.fn(),
  createPublisher: jest.fn(),
  readPublisher: jest.fn(),
  updatePublisher: jest.fn(),
  deletePublisher: jest.fn(),
}));

jest.mock("@/api/auth/me/route", () => ({
  getCurrentUser: jest.fn(),
}));

import { NextResponse } from "next/server";
import * as publisherDB from "@/DB/publisherDB";
import { getCurrentUser } from "@/api/auth/me/route";
import { GET as listPublishers, POST as createPublisher } from "../publishers/route.js";
import {
  GET as getPublisher,
  PATCH as updatePublisher,
  DELETE as deletePublisher,
} from "../publishers/[id]/route.js";

describe("publishers API routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/publishers", () => {
    test("returns all publishers", async () => {
      publisherDB.getAllPublishers.mockResolvedValueOnce([{ id: 1 }]);

      await listPublishers();

      expect(NextResponse.json).toHaveBeenCalledWith([{ id: 1 }]);
    });
  });

  describe("POST /api/publishers", () => {
    test("returns 403 when not admin", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 1, role: "editor" });

      await createPublisher({ json: jest.fn() });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Unauthorized. Admin access required." },
        { status: 403 }
      );
    });

    test("returns 400 when name missing", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 1, role: "admin" });

      await createPublisher({ json: jest.fn().mockResolvedValue({}) });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Publisher name is required" },
        { status: 400 }
      );
    });

    test("creates publisher for admin", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 1, role: "admin" });
      publisherDB.createPublisher.mockResolvedValueOnce({ id: 2, name: "P" });

      await createPublisher({ json: jest.fn().mockResolvedValue({ name: "P" }) });

      expect(publisherDB.createPublisher).toHaveBeenCalledWith({ name: "P" });
      expect(NextResponse.json).toHaveBeenCalledWith(
        { id: 2, name: "P" },
        { status: 201 }
      );
    });
  });

  describe("GET /api/publishers/[id]", () => {
    test("returns 404 when missing", async () => {
      publisherDB.readPublisher.mockResolvedValueOnce(null);

      await getPublisher({}, { params: Promise.resolve({ id: "1" }) });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Publisher not found" },
        { status: 404 }
      );
    });

    test("returns publisher when found", async () => {
      publisherDB.readPublisher.mockResolvedValueOnce({ id: 1 });

      await getPublisher({}, { params: Promise.resolve({ id: "1" }) });

      expect(NextResponse.json).toHaveBeenCalledWith({ id: 1 });
    });
  });

  describe("PATCH /api/publishers/[id]", () => {
    test("returns 403 when not admin", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 1, role: "editor" });

      await updatePublisher({ json: jest.fn() }, { params: Promise.resolve({ id: "1" }) });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Unauthorized. Admin access required." },
        { status: 403 }
      );
    });

    test("updates publisher for admin", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 1, role: "admin" });

      await updatePublisher(
        { json: jest.fn().mockResolvedValue({ name: "New" }) },
        { params: Promise.resolve({ id: "1" }) }
      );

      expect(publisherDB.updatePublisher).toHaveBeenCalledWith({ id: "1", name: "New" });
      expect(NextResponse.json).toHaveBeenCalledWith({
        message: "Publisher updated successfully",
      });
    });
  });

  describe("DELETE /api/publishers/[id]", () => {
    test("returns 403 when not admin", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 1, role: "editor" });

      await deletePublisher({}, { params: Promise.resolve({ id: "1" }) });

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Unauthorized. Admin access required." },
        { status: 403 }
      );
    });

    test("deletes publisher for admin", async () => {
      getCurrentUser.mockResolvedValueOnce({ id: 1, role: "admin" });

      await deletePublisher({}, { params: Promise.resolve({ id: "1" }) });

      expect(publisherDB.deletePublisher).toHaveBeenCalledWith({ id: "1" });
      expect(NextResponse.json).toHaveBeenCalledWith({
        message: "Publisher deleted successfully",
      });
    });
  });
});
