import { describe, expect, it } from "vitest";
import { nicknameSchema, relationship, type Friendship } from "./social";

const request: Friendship = { id: "request", requester: "anna", recipient: "ben", status: "pending", nickname: "Ben" };

describe("friendship states", () => {
  it("pending requests are not friends", () => {
    expect(relationship([request], "anna", "ben")).toBe("outgoing");
    expect(relationship([request], "ben", "anna")).toBe("incoming");
  });
  it("accepted requests count as friends for both participants", () => {
    const accepted = { ...request, status: "accepted" };
    expect(relationship([accepted], "anna", "ben")).toBe("friends");
    expect(relationship([accepted], "ben", "anna")).toBe("friends");
  });
  it("unrelated players are not friends", () => {
    expect(relationship([request], "anna", "cara")).toBe("none");
  });
});

describe("player nickname", () => {
  it("accepts a chosen nickname, but not an email address", () => {
    expect(nicknameSchema.parse("  Henrik_7  ")).toBe("Henrik_7");
    expect(nicknameSchema.safeParse("henrik@example.com").success).toBe(false);
  });
  it("limits nicknames to 3–24 characters", () => {
    expect(nicknameSchema.safeParse("ab").success).toBe(false);
    expect(nicknameSchema.safeParse("a".repeat(25)).success).toBe(false);
    expect(nicknameSchema.safeParse("abc").success).toBe(true);
    expect(nicknameSchema.safeParse("a".repeat(24)).success).toBe(true);
  });
});