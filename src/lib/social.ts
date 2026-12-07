import { z } from "zod";

export const nicknameSchema = z.string().trim().min(3, "Mindestens 3 Zeichen.").max(24, "Höchstens 24 Zeichen.").regex(/^[A-Za-z0-9ÄÖÜäöüß_-]+$/, "Nur Buchstaben, Zahlen, _ und -.");

export type Friendship = { id: string; requester: string; recipient: string; status: string; nickname: string };

export function relationship(friends: Friendship[], userId: string, otherId: string) {
  const connection = friends.find((f) => (f.requester === userId && f.recipient === otherId) || (f.recipient === userId && f.requester === otherId));
  if (!connection) return "none";
  if (connection.status === "accepted") return "friends";
  return connection.recipient === userId ? "incoming" : "outgoing";
}