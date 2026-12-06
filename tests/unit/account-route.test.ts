import { beforeEach, expect, it, vi } from "vitest";

const session = vi.hoisted(() => ({ accountId: null as string | null, renewed: [] as string[] }));
const profile = vi.hoisted(() => ({ account: null as unknown }));

vi.mock("@/lib/practice/session", () => ({
  getPracticeSessionAccountId: async () => session.accountId,
  setPracticeSession: async (id: string) => {
    session.renewed.push(id);
  },
}));
vi.mock("@/lib/practice/service", () => ({
  getPracticeAccountProfile: async () => profile.account,
}));

import { GET } from "@/app/api/account/route";

beforeEach(() => {
  session.accountId = null;
  session.renewed = [];
  profile.account = null;
});

it("refuses a request without a practice session", async () => {
  const response = await GET();
  expect(response.status).toBe(401);
  expect(session.renewed).toEqual([]);
});

it("returns the account's progress and renews the session", async () => {
  session.accountId = "account-1";
  profile.account = { id: "account-1", username: "player", lifetimeProgress: { totalCorrect: 41 } };
  const response = await GET();
  expect(response.status).toBe(200);
  expect(response.headers.get("Cache-Control")).toBe("no-store");
  expect(await response.json()).toEqual({ account: profile.account });
  expect(session.renewed).toEqual(["account-1"]);
});

it("refuses a session whose account no longer exists", async () => {
  session.accountId = "gone";
  const response = await GET();
  expect(response.status).toBe(401);
  expect(session.renewed).toEqual([]);
});
