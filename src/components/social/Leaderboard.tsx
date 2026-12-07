import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Crown, Globe, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { leaderboardOptions } from "@/lib/social-queries";
import { levelFromXp } from "@/lib/levels";
import { cn } from "@/lib/utils";

const number = (n: number) => new Intl.NumberFormat("de-DE").format(n);

export function Leaderboard({ scope, userId }: { scope: "friends" | "global"; userId: string }) {
  const [offset, setOffset] = useState(0);
  const { data: rows } = useSuspenseQuery(leaderboardOptions(scope, offset));
  const total = rows[0]?.total_count ?? 0;
  const own = rows.find((r) => r.user_id === userId);
  return (
    <section className="min-w-0 space-y-6">
      <div className="flex items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-xl font-bold">{scope === "friends" ? <Users className="size-5" /> : <Globe className="size-5" />}{scope === "friends" ? "Freunde-Rangliste" : "Weltrangliste"}</h2><span className="text-xs text-muted-foreground">{number(total)} {total === 1 ? "Spieler" : "Spieler"}</span></div>
      {own && <div className="flex flex-wrap items-center justify-between gap-3 border-y border-accent/30 bg-accent/10 px-4 py-3"><div><p className="text-xs font-semibold text-muted-foreground">Dein Platz</p><p className="font-display text-2xl font-extrabold">#{own.place} <span className="text-sm font-medium">{own.nickname}</span></p></div><div className="text-right"><p className="font-bold tabular">{number(own.xp)} XP</p><p className="text-xs text-muted-foreground">Level {levelFromXp(own.xp).level}</p></div></div>}
      {rows.length === 0 ? <div className="border-y py-12 text-center"><Globe className="mx-auto mb-3 size-8 text-muted-foreground" /><h3 className="font-display text-lg font-bold">Die Welt wartet auf ihren ersten Spieler</h3><p className="mt-2 text-sm text-muted-foreground">Noch nimmt niemand an der Weltrangliste teil.</p></div> : <div className="overflow-x-auto"><table className="w-full text-left text-sm" aria-label={scope === "friends" ? "Freunde-Rangliste" : "Weltrangliste"}><thead className="border-b text-xs text-muted-foreground"><tr><th className="w-14 pb-3 font-medium">Platz</th><th className="pb-3 font-medium">Spieler</th><th className="w-16 pb-3 text-center font-medium">Level</th><th className="w-24 pb-3 text-right font-medium">XP</th></tr></thead><tbody className="divide-y">{rows.map((r) => <tr key={r.user_id} className={cn(r.user_id === userId && "bg-secondary/60")}><td className="py-4 pl-2 font-display text-lg font-bold tabular">{r.place === 1 ? <Crown className="size-5 text-accent" aria-label="Platz 1" /> : `#${r.place}`}</td><td className="py-4 pr-2"><div className="flex items-center gap-3"><span className={cn("hidden size-9 shrink-0 items-center justify-center rounded-full font-display font-bold sm:flex", r.place <= 3 ? "bg-accent/15 text-accent" : "bg-secondary text-foreground")}>{r.nickname.slice(0, 1).toUpperCase()}</span><span className="break-all font-semibold">{r.nickname}{r.user_id === userId && <span className="ml-2 text-xs font-normal text-muted-foreground">Du</span>}</span></div></td><td className="py-4 text-center tabular">{levelFromXp(r.xp).level}</td><td className="py-4 pr-2 text-right font-bold tabular">{number(r.xp)}</td></tr>)}</tbody></table></div>}
      {total > 25 && <div className="flex items-center justify-between"><Button size="icon" variant="soft" title="Vorherige Seite" aria-label="Vorherige Ranglistenseite" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - 25))}><ChevronLeft /></Button><span className="text-xs text-muted-foreground">Seite {offset / 25 + 1} von {Math.ceil(total / 25)}</span><Button size="icon" variant="soft" title="Nächste Seite" aria-label="Nächste Ranglistenseite" disabled={offset + 25 >= total} onClick={() => setOffset(offset + 25)}><ChevronRight /></Button></div>}
      <p className="text-xs text-muted-foreground">Gesammelte XP · Bei gleicher Punktzahl teilt ihr euch den Platz.</p>
    </section>
  );
}