import { useState } from "react";
import { Globe, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { nicknameSchema } from "@/lib/social";
import { useSocialActions } from "@/lib/social-queries";
import { villageError } from "@/lib/village-queries";

export function PlayerProfile({ userId, profile, onSaved }: { userId: string; profile: { nickname: string; global_visible: boolean } | null; onSaved?: () => void }) {
  const [name, setName] = useState(profile?.nickname ?? "");
  const [global, setGlobal] = useState(profile?.global_visible ?? false);
  const [error, setError] = useState("");
  const actions = useSocialActions(userId);
  return (
    <form className="space-y-5" onSubmit={async (e) => {
      e.preventDefault();
      const parsed = nicknameSchema.safeParse(name);
      if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Ungültiger Name."); return; }
      setError("");
      try { await actions.profile.mutateAsync({ nickname: parsed.data, global_visible: global, exists: !!profile }); toast.success("Spielerprofil gespeichert"); onSaved?.(); }
      catch (e) { setError(villageError(e)); }
    }}>
      <div className="space-y-2"><Label htmlFor="player-name">Dein Spielername</Label><Input id="player-name" autoComplete="nickname" placeholder="Dein Name" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} required /><p className="text-xs text-muted-foreground">3–24 Zeichen · Buchstaben, Zahlen, _ oder -</p></div>
      <div className="flex items-center justify-between gap-4 border-y py-4"><Label htmlFor="global-ranking" className="flex items-center gap-2"><Globe className="size-4" /> In der Weltrangliste sichtbar</Label><Switch id="global-ranking" checked={global} onCheckedChange={setGlobal} /></div>
      <p className="flex items-start gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0" />Nur dein Spielername und deine Punkte sind sichtbar. Deine E-Mail und Gewohnheiten bleiben privat.</p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" variant="hero" disabled={actions.profile.isPending}><Save />{profile ? "Speichern" : "Spielerprofil anlegen"}</Button>
    </form>
  );
}