import { beforeEach, describe, expect, it, vi } from "vitest";

const authServiceMocks = vi.hoisted(() => ({
  loginUser: vi.fn(),
  logoutUser: vi.fn(),
  refreshUserSession: vi.fn(),
  registerUser: vi.fn()
}));

vi.mock("@/server/services/auth-service", () => authServiceMocks);

import { POST as loginRoute } from "@/app/api/auth/login/route";
import { POST as logoutRoute } from "@/app/api/auth/logout/route";
import { POST as refreshRoute } from "@/app/api/auth/refresh/route";
import { POST as registerRoute } from "@/app/api/auth/register/route";

describe("auth routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("registers a user through the register route", async () => {
    authServiceMocks.registerUser.mockResolvedValue({
      user: { id: "user_1", email: "muskan@example.com", name: "Muskan", sex: "female", age: 27, height: 165, weight: 58 },
      accessToken: "access-token",
      refreshToken: "refresh-token"
    });

    const request = new Request("http://localhost/api/auth/register", {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify({
        email: "  Muskan@Example.com ",
        password: "supersecret",
        name: "Muskan",
        sex: "female",
        age: "27",
        height: "165",
        weight: "58"
      })
    });

    const response = await registerRoute(request);
    const payload = await response.json();

    expect(response.status).toBe(201);
    expect(authServiceMocks.registerUser).toHaveBeenCalledWith({
      email: "muskan@example.com",
      password: "supersecret",
      name: "Muskan",
      sex: "female",
      age: 27,
      height: 165,
      weight: 58
    });
    expect(payload).toEqual({
      user: { id: "user_1", email: "muskan@example.com", name: "Muskan", sex: "female", age: 27, height: 165, weight: 58 },
      accessToken: "access-token",
      refreshToken: "refresh-token"
    });
  });

  it("rejects invalid register payloads", async () => {
    const request = new Request("http://localhost/api/auth/register", {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify({
        email: "bad-email",
        password: "short",
        sex: "unknown",
        age: 0,
        height: 0,
        weight: 0
      })
    });

    const response = await registerRoute(request);
    const payload = await response.json();

    expect(response.status).toBe(400);
    expect(authServiceMocks.registerUser).not.toHaveBeenCalled();
    expect(payload.error).toBe("email must be a valid email address.");
  });

  it("logs in a user through the login route", async () => {
    authServiceMocks.loginUser.mockResolvedValue({
      user: { id: "user_1", email: "muskan@example.com", name: "Muskan" },
      accessToken: "access-token",
      refreshToken: "refresh-token"
    });

    const request = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify({
        email: "MUSKAN@example.com",
        password: "supersecret"
      })
    });

    const response = await loginRoute(request);
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(authServiceMocks.loginUser).toHaveBeenCalledWith({
      email: "muskan@example.com",
      password: "supersecret"
    });
    expect(payload.accessToken).toBe("access-token");
    expect(payload.refreshToken).toBe("refresh-token");
  });

  it("refreshes a user session", async () => {
    authServiceMocks.refreshUserSession.mockResolvedValue({
      user: { id: "user_1", email: "muskan@example.com", name: "Muskan" },
      accessToken: "next-access-token",
      refreshToken: "next-refresh-token"
    });

    const request = new Request("http://localhost/api/auth/refresh", {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify({
        refreshToken: "old-refresh-token"
      })
    });

    const response = await refreshRoute(request);
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(authServiceMocks.refreshUserSession).toHaveBeenCalledWith({
      refreshToken: "old-refresh-token"
    });
    expect(payload.accessToken).toBe("next-access-token");
    expect(payload.refreshToken).toBe("next-refresh-token");
  });

  it("logs out using a refresh token", async () => {
    authServiceMocks.logoutUser.mockResolvedValue({ success: true });

    const request = new Request("http://localhost/api/auth/logout", {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify({
        refreshToken: "refresh-token"
      })
    });

    const response = await logoutRoute(request);
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(authServiceMocks.logoutUser).toHaveBeenCalledWith({
      refreshToken: "refresh-token"
    });
    expect(payload).toEqual({ success: true });
  });

  it("rejects invalid logout payloads", async () => {
    const request = new Request("http://localhost/api/auth/logout", {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify({})
    });

    const response = await logoutRoute(request);
    const payload = await response.json();

    expect(response.status).toBe(400);
    expect(payload.error).toBe("refreshToken is required.");
  });
});
