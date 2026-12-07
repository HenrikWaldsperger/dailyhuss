import { Suspense, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Globe, Pencil, RefreshCw, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FriendsPanel } from "@/components/social/FriendsPanel";
import { Leaderboard } from "@/components/social/Leaderboard";
import { PlayerProfile } from "@/components/social/PlayerProfile";
import { friendsOptions, leaderboardOptions, profileOptions } from "@/lib/social-queries";

export const Route = createFileRoute("/_authenticated/freunde")({
  head: () => ({ meta: [
    { title: "Freunde & Ranglisten – DailyHuss" },
    { name: "description", content: "Finde deine Freunde und messt eure Fortschritte in der Freunde- und Weltrangliste." },
    { property: "og:title", content: "Freunde & Ranglisten – DailyHuss" },
    { property: "og:description", content: "Gemeinsam dranbleiben: Freunden folgen und XP in der Rangliste vergleichen." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(profileOptions(context.user.id)),
    context.queryClient.ensureQueryData(friendsOptions(context.user.id)),
    context.queryClient.ensureQueryData(leaderboardOptions("friends")),
  ]),
  component: FriendsPage,
});

function FriendsPage() {
  const { user } = Route.useRouteContext();
  const { data: profile } = useSuspenseQuery(profileOptions(user.id));
  const { data: friends } = useSuspenseQuery(friendsOptions(user.id));
  const qc = useQueryClient();
  const [scope, setScope] = useState<"friends" | "global">("friends");
  const [editing, setEditing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  return <div className="space-y-8">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-medium text-muted-foreground">Zusammen zählt jeder Schritt</p><h1 className="mt-1 text-4xl font-extrabold sm:text-5xl">Freunde<span className="text-accent">.</span></h1></div>{profile && <div className="flex items-center gap-2"><span className="max-w-48 break-all text-sm font-semibold">{profile.nickname}</span><Button variant="soft" size="icon" title="Spielerprofil bearbeiten" aria-label="Spielerprofil bearbeiten" onClick={() => setEditing(true)}><Pencil /></Button><Button variant="ghost" size="icon" title="Aktualisieren" aria-label="Freunde und Rangliste aktualisieren" disabled={refreshing} onClick={async () => { setRefreshing(true); try { await qc.invalidateQueries({ queryKey: ["social"] }); } finally { setRefreshing(false); } }}><RefreshCw className={refreshing ? "animate-spin" : ""} /></Button></div>}</header>
    {!profile ? <section className="max-w-lg border-y py-8"><h2 className="mb-5 text-2xl font-bold">Dein Platz in der Community</h2><PlayerProfile userId={user.id} profile={null} /></section> : <>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]"><div className="min-w-0 space-y-6"><Tabs value={scope} onValueChange={(v) => setScope(v === "global" ? "global" : "friends")}><TabsList><TabsTrigger value="friends"><Users className="mr-2 size-4" /> Freunde</TabsTrigger><TabsTrigger value="global"><Globe className="mr-2 size-4" /> Welt</TabsTrigger></TabsList></Tabs>
      {scope === "global" && !profile.global_visible && <div className="flex flex-wrap items-center justify-between gap-3 border-y py-3"><p className="text-sm text-muted-foreground">Du bist in der Weltrangliste noch nicht sichtbar.</p><Button variant="soft" size="sm" onClick={() => setEditing(true)}><Globe /> Teilnehmen</Button></div>}
      <Suspense fallback={<p className="py-10 text-sm text-muted-foreground">Rangliste wird geladen …</p>}><Leaderboard key={scope} scope={scope} userId={user.id} /></Suspense></div><FriendsPanel userId={user.id} friends={friends} /></div>
      <Dialog open={editing} onOpenChange={setEditing}><DialogContent><DialogHeader><DialogTitle>Dein Spielerprofil</DialogTitle></DialogHeader><PlayerProfile key={profile.nickname + profile.global_visible} userId={user.id} profile={profile} onSaved={() => setEditing(false)} /></DialogContent></Dialog>
    </>}
  </div>;
}