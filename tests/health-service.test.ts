import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError } from "@/lib/http";

const healthMutationMocks = vi.hoisted(() => ({
  createHealthStat: vi.fn()
}));

const healthQueryMocks = vi.hoisted(() => ({
  listHealthStatsByUserId: vi.fn()
}));

const userQueryMocks = vi.hoisted(() => ({
  getUserById: vi.fn()
}));

vi.mock("@/server/mutations/health-stats", () => healthMutationMocks);
vi.mock("@/server/queries/health-stats", () => healthQueryMocks);
vi.mock("@/server/queries/users", () => userQueryMocks);

import { createHealthStatForUser, listHealthStatsForUser } from "@/server/services/health-service";

describe("health service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("stores menstruation for female users", async () => {
    userQueryMocks.getUserById.mockResolvedValue({
      id: "user_1",
      sex: "FEMALE"
    });
    healthMutationMocks.createHealthStat.mockResolvedValue({
      id: "stat_1",
      userId: "user_1",
      menstruation: true,
      source: "apple-shortcuts"
    });

    await createHealthStatForUser("user_1", {
      steps: 4000,
      energy: 6,
      menstruation: true,
      distance: 3.2
    });

    expect(healthMutationMocks.createHealthStat).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "user_1",
        menstruation: true
      })
    );
  });

  it("does not store menstruation for male users", async () => {
    userQueryMocks.getUserById.mockResolvedValue({
      id: "user_1",
      sex: "MALE"
    });
    healthMutationMocks.createHealthStat.mockResolvedValue({
      id: "stat_1",
      userId: "user_1",
      menstruation: null,
      source: "apple-shortcuts"
    });

    await createHealthStatForUser("user_1", {
      steps: 4000,
      energy: 6,
      menstruation: true,
      distance: 3.2
    });

    expect(healthMutationMocks.createHealthStat).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "user_1",
        menstruation: null
      })
    );
  });

  it("requires menstruation for female users", async () => {
    userQueryMocks.getUserById.mockResolvedValue({
      id: "user_1",
      sex: "FEMALE"
    });

    await expect(
      createHealthStatForUser("user_1", {
        steps: 4000,
        energy: 6,
        distance: 3.2
      })
    ).rejects.toMatchObject({
      message: "menstruation is required for female users.",
      statusCode: 400
    } satisfies Partial<AppError>);
  });

  it("lists health stats for a user", async () => {
    healthQueryMocks.listHealthStatsByUserId.mockResolvedValue([{ id: "stat_1", userId: "user_1" }]);

    const result = await listHealthStatsForUser("user_1");

    expect(healthQueryMocks.listHealthStatsByUserId).toHaveBeenCalledWith("user_1");
    expect(result).toEqual([{ id: "stat_1", userId: "user_1" }]);
  });
});
