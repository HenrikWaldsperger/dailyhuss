import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { nicknameSchema, type Friendship } from "./social";

export const profileOptions = (userId: string) => queryOptions({
  queryKey: ["social", "profile", userId],
  queryFn: async () => {
    const { data, error } = await supabase.from("profiles").select("nickname, global_visible").eq("user_id", userId).maybeSingle();
    if (error) throw error;
    return data;
  },
});

export const friendsOptions = (userId: string) => queryOptions({
  queryKey: ["social", "friends", userId],
  queryFn: async (): Promise<Friendship[]> => {
    const { data, error } = await supabase.from("friendships").select("id, requester, recipient, status").order("created_at", { ascending: false });
    if (error) throw error;
    if (!data?.length) return [];
    const ids = data.map((f) => f.requester === userId ? f.recipient : f.requester);
    const { data: names, error: namesError } = await supabase.from("profiles").select("user_id, nickname").in("user_id", ids);
    if (namesError) throw namesError;
    return data.map((f) => ({ ...f, nickname: names?.find((p) => p.user_id === (f.requester === userId ? f.recipient : f.requester))?.nickname ?? "Spieler" }));
  },
});

export const leaderboardOptions = (scope: "friends" | "global", offset = 0) => queryOptions({
  queryKey: ["social", "leaderboard", scope, offset],
  queryFn: async () => {
    const { data, error } = await supabase.rpc("social_leaderboard", { _scope: scope, _offset: offset, _timezone: Intl.DateTimeFormat().resolvedOptions().timeZone });
    if (error) throw error;
    return data ?? [];
  },
  staleTime: 0,
});

export const searchPlayersOptions = (term: string, userId: string) => queryOptions({
  queryKey: ["social", "search", term, userId],
  queryFn: async () => {
    const escaped = term.replace(/[\\%_]/g, "\\$&");
    const { data, error } = await supabase.from("profiles").select("user_id, nickname").ilike("nickname", `%${escaped}%`).neq("user_id", userId).order("nickname").limit(20);
    if (error) throw error;
    return data ?? [];
  },
  enabled: term.length >= 2,
});

export function useSocialActions(userId: string) {
  const qc = useQueryClient();
  const onSettled = () => qc.invalidateQueries({ queryKey: ["social"] });
  const profile = useMutation({
    mutationFn: async (a: { nickname: string; global_visible: boolean; exists: boolean }) => {
      const nickname = nicknameSchema.parse(a.nickname);
      const fields = { nickname, global_visible: a.global_visible };
      const { error } = a.exists ? await supabase.from("profiles").update(fields).eq("user_id", userId) : await supabase.from("profiles").insert({ ...fields, user_id: userId });
      if (error?.code === "23505") throw new Error("Dieser Spielername ist schon vergeben.");
      if (error) throw error;
    }, onSettled,
  });
  const request = useMutation({ mutationFn: async (recipient: string) => { const { error } = await supabase.rpc("friend_request", { _recipient: recipient }); if (error) throw error; }, onSettled });
  const respond = useMutation({ mutationFn: async (a: { id: string; accept: boolean }) => { const { error } = await supabase.rpc("friend_respond", { _id: a.id, _accept: a.accept }); if (error) throw error; }, onSettled });
  const remove = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.rpc("friend_remove", { _id: id }); if (error) throw error; }, onSettled });
  return { profile, request, respond, remove };
}