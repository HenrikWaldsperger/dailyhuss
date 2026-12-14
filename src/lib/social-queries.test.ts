import { beforeEach, describe, expect, it, vi } from "vitest";
const { rpc, from } = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc, from } }));
import { friendsOptions, searchPlayersOptions } from "./social-queries";

describe("restricted player name access", () => {
  beforeEach(() => vi.clearAllMocks());
  it("searches through the names-only endpoint, never full profiles", async () => {
    rpc.mockResolvedValue({ data: [{ user_id: "other", nickname: "Henrik" }], error: null });
    const options = searchPlayersOptions("Henrik", "me");
    const result = await (options.queryFn as () => Promise<unknown>)();
    expect(rpc).toHaveBeenCalledWith("search_player_names", { _term: "Henrik" });
    expect(from).not.toHaveBeenCalled();
    expect(result).toEqual([{ user_id: "other", nickname: "Henrik" }]);
  });
  it("resolves friends and request names through the participant-only endpoint", async () => {
    const rows = [{ id: "request", requester: "other", recipient: "me", status: "pending" }];
    const order = vi.fn().mockResolvedValue({ data: rows, error: null });
    from.mockReturnValue({ select: vi.fn().mockReturnValue({ order }) });
    rpc.mockResolvedValue({ data: [{ user_id: "other", nickname: "Henrik" }], error: null });
    const result = await (friendsOptions("me").queryFn as () => Promise<unknown>)();
    expect(from).toHaveBeenCalledTimes(1);
    expect(from).toHaveBeenCalledWith("friendships");
    expect(rpc).toHaveBeenCalledWith("friend_player_names");
    expect(result).toEqual([{ ...rows[0], nickname: "Henrik" }]);
  });
});