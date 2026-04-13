import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError } from "@/lib/http";
import { hashPassword } from "@/server/auth/password";

const authTokenMocks = vi.hoisted(() => ({
  createAccessToken: vi.fn(),
  createRefreshToken: vi.fn(),
  hashRefreshToken: vi.fn(),
  verifyAccessToken: vi.fn()
}));

const refreshTokenMutationMocks = vi.hoisted(() => ({
  createRefreshTokenRecord: vi.fn(),
  revokeActiveRefreshTokensByUserId: vi.fn(),
  revokeRefreshTokenByHash: vi.fn()
}));

const refreshTokenQueryMocks = vi.hoisted(() => ({
  getActiveRefreshTokenByHash: vi.fn()
}));

const userMutationMocks = vi.hoisted(() => ({
  createUser: vi.fn()
}));

const userQueryMocks = vi.hoisted(() => ({
  getUserByEmail: vi.fn()
}));

vi.mock("@/server/auth/token", () => authTokenMocks);
vi.mock("@/server/mutations/refresh-tokens", () => refreshTokenMutationMocks);
vi.mock("@/server/queries/refresh-tokens", () => refreshTokenQueryMocks);
vi.mock("@/server/mutations/users", () => userMutationMocks);
vi.mock("@/server/queries/users", () => userQueryMocks);

import { requireAuthenticatedSession } from "@/server/auth/session";
import { loginUser, logoutUser, refreshUserSession, registerUser } from "@/server/services/auth-service";

describe("auth services and session handling", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authTokenMocks.createRefreshToken.mockReturnValue({
      value: "refresh-token",
      tokenHash: "refresh-hash",
      expiresAt: new Date("2026-05-13T10:00:00.000Z")
    });
  });

  it("registers a user and returns a token", async () => {
    userQueryMocks.getUserByEmail.mockResolvedValue(null);
    userMutationMocks.createUser.mockResolvedValue({
      id: "user_1",
      email: "muskan@example.com",
      name: "Muskan",
      sex: "FEMALE",
      age: 27,
      height: 165,
      weight: 58,
      passwordHash: "hashed",
      createdAt: new Date("2026-04-13T10:00:00.000Z"),
      updatedAt: new Date("2026-04-13T10:00:00.000Z")
    });
    authTokenMocks.createAccessToken.mockResolvedValue("access-token");

    const result = await registerUser({
      email: "muskan@example.com",
      password: "supersecret",
      name: "Muskan",
      sex: "female",
      age: 27,
      height: 165,
      weight: 58
    });

    expect(userMutationMocks.createUser).toHaveBeenCalledWith({
      email: "muskan@example.com",
      name: "Muskan",
      sex: "FEMALE",
      age: 27,
      height: 165,
      weight: 58,
      passwordHash: expect.any(String)
    });
    expect(refreshTokenMutationMocks.revokeActiveRefreshTokensByUserId).toHaveBeenCalledWith("user_1");
    expect(refreshTokenMutationMocks.createRefreshTokenRecord).toHaveBeenCalledWith({
      userId: "user_1",
      tokenHash: "refresh-hash",
      expiresAt: new Date("2026-05-13T10:00:00.000Z")
    });
    expect(result.accessToken).toBe("access-token");
    expect(result.refreshToken).toBe("refresh-token");
    expect(result.user.email).toBe("muskan@example.com");
    expect(result.user.sex).toBe("female");
  });

  it("rejects duplicate registration", async () => {
    userQueryMocks.getUserByEmail.mockResolvedValue({
      id: "user_1"
    });

    await expect(
      registerUser({
        email: "muskan@example.com",
        password: "supersecret",
        name: "Muskan",
        sex: "female",
        age: 27,
        height: 165,
        weight: 58
      })
    ).rejects.toMatchObject({
      message: "A user with that email already exists.",
      statusCode: 409
    });
  });

  it("logs in with valid credentials", async () => {
    userQueryMocks.getUserByEmail.mockResolvedValue({
      id: "user_1",
      email: "muskan@example.com",
      name: "Muskan",
      sex: "FEMALE",
      age: 27,
      height: 165,
      weight: 58,
      passwordHash: hashPassword("supersecret"),
      createdAt: new Date("2026-04-13T10:00:00.000Z"),
      updatedAt: new Date("2026-04-13T10:00:00.000Z")
    });
    authTokenMocks.createAccessToken.mockResolvedValue("access-token");

    const result = await loginUser({
      email: "muskan@example.com",
      password: "supersecret"
    });

    expect(refreshTokenMutationMocks.revokeActiveRefreshTokensByUserId).toHaveBeenCalledWith("user_1");
    expect(result.accessToken).toBe("access-token");
    expect(result.refreshToken).toBe("refresh-token");
    expect(result.user.id).toBe("user_1");
  });

  it("rejects invalid login credentials", async () => {
    userQueryMocks.getUserByEmail.mockResolvedValue(null);

    await expect(
      loginUser({
        email: "muskan@example.com",
        password: "supersecret"
      })
    ).rejects.toMatchObject({
      message: "Invalid email or password.",
      statusCode: 401
    });
  });

  it("refreshes a session by rotating the refresh token", async () => {
    authTokenMocks.hashRefreshToken.mockReturnValue("old-refresh-hash");
    authTokenMocks.createAccessToken.mockResolvedValue("next-access-token");
    refreshTokenQueryMocks.getActiveRefreshTokenByHash.mockResolvedValue({
      user: {
        id: "user_1",
        email: "muskan@example.com",
        name: "Muskan",
        sex: "FEMALE",
        age: 27,
        height: 165,
        weight: 58,
        createdAt: new Date("2026-04-13T10:00:00.000Z"),
        updatedAt: new Date("2026-04-13T10:00:00.000Z")
      }
    });

    const result = await refreshUserSession({
      refreshToken: "old-refresh-token"
    });

    expect(authTokenMocks.hashRefreshToken).toHaveBeenCalledWith("old-refresh-token");
    expect(refreshTokenMutationMocks.revokeRefreshTokenByHash).toHaveBeenCalledWith("old-refresh-hash");
    expect(refreshTokenMutationMocks.revokeActiveRefreshTokensByUserId).toHaveBeenCalledWith("user_1");
    expect(result.accessToken).toBe("next-access-token");
    expect(result.refreshToken).toBe("refresh-token");
    expect(result.user.id).toBe("user_1");
  });

  it("rejects invalid refresh tokens", async () => {
    authTokenMocks.hashRefreshToken.mockReturnValue("missing-refresh-hash");
    refreshTokenQueryMocks.getActiveRefreshTokenByHash.mockResolvedValue(null);

    await expect(
      refreshUserSession({
        refreshToken: "missing-refresh-token"
      })
    ).rejects.toMatchObject({
      message: "Invalid or expired refresh token.",
      statusCode: 401
    });
  });

  it("revokes a refresh token during logout", async () => {
    authTokenMocks.hashRefreshToken.mockReturnValue("refresh-hash");
    refreshTokenQueryMocks.getActiveRefreshTokenByHash.mockResolvedValue({
      userId: "user_1"
    });

    const result = await logoutUser({
      refreshToken: "refresh-token"
    });

    expect(refreshTokenMutationMocks.revokeRefreshTokenByHash).toHaveBeenCalledWith("refresh-hash");
    expect(result).toEqual({ success: true });
  });

  it("returns an authenticated session for a valid token", async () => {
    authTokenMocks.verifyAccessToken.mockResolvedValue({
      sub: "user_1",
      email: "muskan@example.com"
    });

    const session = await requireAuthenticatedSession(
      new Request("http://localhost/api/health-stats", {
        headers: {
          authorization: "Bearer jwt-token"
        }
      })
    );

    expect(session.token).toBe("jwt-token");
    expect(session.payload.sub).toBe("user_1");
  });

  it("rejects invalid tokens", async () => {
    authTokenMocks.verifyAccessToken.mockResolvedValue(null);

    await expect(
      requireAuthenticatedSession(
        new Request("http://localhost/api/health-stats", {
          headers: {
            authorization: "Bearer jwt-token"
          }
        })
      )
    ).rejects.toBeInstanceOf(AppError);

    await expect(
      requireAuthenticatedSession(
        new Request("http://localhost/api/health-stats", {
          headers: {
            authorization: "Bearer jwt-token"
          }
        })
      )
    ).rejects.toMatchObject({
      message: "Invalid or expired session.",
      statusCode: 401
    });
  });
});
