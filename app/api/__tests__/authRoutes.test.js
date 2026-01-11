process.env.JWT_SECRET = "test-secret";
process.env.NODE_ENV = "test";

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

jest.mock("jose", () => ({
  jwtVerify: jest.fn(),
  SignJWT: class {
    constructor(payload) {
      this.payload = payload;
    }
    setProtectedHeader() {
      return this;
    }
    setIssuedAt() {
      return this;
    }
    setExpirationTime() {
      return this;
    }
    sign() {
      return Promise.resolve("signed-token");
    }
  },
}));

jest.mock("@/DB/userDB", () => ({
  readUserByEmail: jest.fn(),
}));

jest.mock("@/utils/hashPassword", () => ({
  comparePassword: jest.fn(),
}));

import { NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { readUserByEmail } from "@/DB/userDB";
import { comparePassword } from "@/utils/hashPassword";
import { GET as getMe } from "../auth/me/route.js";
import { POST as login } from "../auth/login/route.js";
import { POST as logout } from "../auth/logout/route.js";

describe("auth API routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/auth/me", () => {
    test("returns 401 when session cookie is missing", async () => {
      const req = { cookies: { get: jest.fn().mockReturnValue(undefined) } };

      await getMe(req);

      expect(NextResponse.json).toHaveBeenCalledWith(
        { user: null },
        { status: 401 }
      );
    });

    test("returns 401 when token verification fails", async () => {
      const req = { cookies: { get: jest.fn().mockReturnValue({ value: "bad" }) } };
      jwtVerify.mockRejectedValueOnce(new Error("invalid"));

      await getMe(req);

      expect(NextResponse.json).toHaveBeenCalledWith(
        { user: null },
        { status: 401 }
      );
    });

    test("returns user when token is valid", async () => {
      const req = { cookies: { get: jest.fn().mockReturnValue({ value: "ok" }) } };
      jwtVerify.mockResolvedValueOnce({
        payload: { sub: "1", email: "user@test.com", role: "author" },
      });

      await getMe(req);

      expect(NextResponse.json).toHaveBeenCalledWith(
        { user: { id: "1", email: "user@test.com", role: "author" } },
        { status: 200 }
      );
    });
  });

  describe("POST /api/auth/login", () => {
    test("returns 400 when email or password missing", async () => {
      const req = { json: jest.fn().mockResolvedValue({ email: "", password: "" }) };

      await login(req);

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Email et mot de passe requis." },
        { status: 400 }
      );
    });

    test("returns 401 when user is not found", async () => {
      const req = { json: jest.fn().mockResolvedValue({ email: "a@b.com", password: "pw" }) };
      readUserByEmail.mockResolvedValueOnce(null);

      await login(req);

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Identifiants invalides." },
        { status: 401 }
      );
    });

    test("returns 401 when password does not match", async () => {
      const req = { json: jest.fn().mockResolvedValue({ email: "a@b.com", password: "pw" }) };
      readUserByEmail.mockResolvedValueOnce({
        id: 1,
        email: "a@b.com",
        hashPassword: "hash",
        isActive: true,
      });
      comparePassword.mockResolvedValueOnce(false);

      await login(req);

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Identifiants invalides." },
        { status: 401 }
      );
    });

    test("returns 403 when account is inactive", async () => {
      const req = { json: jest.fn().mockResolvedValue({ email: "a@b.com", password: "pw" }) };
      readUserByEmail.mockResolvedValueOnce({
        id: 1,
        email: "a@b.com",
        hashPassword: "hash",
        isActive: false,
      });
      comparePassword.mockResolvedValueOnce(true);

      await login(req);

      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Votre compte est en attente de validation par un administrateur." },
        { status: 403 }
      );
    });

    test("returns user and sets session cookie on success", async () => {
      const req = { json: jest.fn().mockResolvedValue({ email: "a@b.com", password: "pw" }) };
      readUserByEmail.mockResolvedValueOnce({
        id: 1,
        email: "a@b.com",
        role: "author",
        hashpassword: "hash",
        isactive: true,
      });
      comparePassword.mockResolvedValueOnce(true);

      const res = await login(req);

      expect(res.body).toEqual({
        message: "Connexion reussie",
        user: { id: 1, email: "a@b.com", role: "author", isactive: true },
      });
      expect(res.cookies.set).toHaveBeenCalledWith(
        "session",
        "signed-token",
        expect.objectContaining({
          httpOnly: true,
          sameSite: "lax",
          path: "/",
        })
      );
    });
  });

  describe("POST /api/auth/logout", () => {
    test("clears the session cookie", async () => {
      const res = await logout();

      expect(res.body).toEqual({ message: "Déconnecté" });
      expect(res.cookies.set).toHaveBeenCalledWith(
        "session",
        "",
        expect.objectContaining({
          httpOnly: true,
          path: "/",
        })
      );
    });
  });
});
