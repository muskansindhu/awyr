import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError } from "@/lib/http";

const authSessionMocks = vi.hoisted(() => ({
  requireAuthenticatedSession: vi.fn()
}));

const healthServiceMocks = vi.hoisted(() => ({
  createHealthStatForUser: vi.fn(),
  listHealthStatsForUser: vi.fn()
}));

vi.mock("@/server/auth/session", () => authSessionMocks);
vi.mock("@/server/services/health-service", () => healthServiceMocks);

import { GET, POST } from "@/app/api/health-stats/route";

describe("health stats routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a health stat for an authenticated user", async () => {
    authSessionMocks.requireAuthenticatedSession.mockResolvedValue({
      payload: {
        sub: "user_1",
        email: "muskan@example.com"
      }
    });
    healthServiceMocks.createHealthStatForUser.mockResolvedValue({
      id: "stat_1",
      userId: "user_1",
      steps: 8123,
      energy: 7,
      menstruation: false,
      distance: 4.5
    });

    const request = new Request("http://localhost/api/health-stats", {
      method: "POST",
      headers: {
        authorization: "Bearer jwt-token",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        steps: "8123",
        energy: "7",
        menstruation: "false",
        distance: "4.5"
      })
    });

    const response = await POST(request);
    const payload = await response.json();

    expect(response.status).toBe(201);
    expect(healthServiceMocks.createHealthStatForUser).toHaveBeenCalledWith("user_1", {
      steps: 8123,
      energy: 7,
      menstruation: false,
      distance: 4.5
    });
    expect(payload.entry.id).toBe("stat_1");
  });

  it("returns 400 for invalid health-stat payloads", async () => {
    authSessionMocks.requireAuthenticatedSession.mockResolvedValue({
      payload: {
        sub: "user_1",
        email: "muskan@example.com"
      }
    });

    const request = new Request("http://localhost/api/health-stats", {
      method: "POST",
      headers: {
        authorization: "Bearer jwt-token",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        steps: -1,
        energy: 11,
        menstruation: "sometimes",
        distance: 2
      })
    });

    const response = await POST(request);
    const payload = await response.json();

    expect(response.status).toBe(400);
    expect(healthServiceMocks.createHealthStatForUser).not.toHaveBeenCalled();
    expect(payload.error).toBe("steps must be 0 or greater.");
  });

  it("lists health stats for an authenticated user", async () => {
    authSessionMocks.requireAuthenticatedSession.mockResolvedValue({
      payload: {
        sub: "user_1",
        email: "muskan@example.com"
      }
    });
    healthServiceMocks.listHealthStatsForUser.mockResolvedValue([
      { id: "stat_2", userId: "user_1" },
      { id: "stat_1", userId: "user_1" }
    ]);

    const request = new Request("http://localhost/api/health-stats", {
      method: "GET",
      headers: {
        authorization: "Bearer jwt-token"
      }
    });

    const response = await GET(request);
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(healthServiceMocks.listHealthStatsForUser).toHaveBeenCalledWith("user_1");
    expect(payload.entries).toHaveLength(2);
  });

  it("returns 401 for unauthenticated requests", async () => {
    authSessionMocks.requireAuthenticatedSession.mockRejectedValue(new AppError("Authentication required.", 401));

    const request = new Request("http://localhost/api/health-stats", {
      method: "GET"
    });

    const response = await GET(request);
    const payload = await response.json();

    expect(response.status).toBe(401);
    expect(payload.error).toBe("Authentication required.");
  });
});
