import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, Search, UserPlus, UserRoundMinus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { relationship, type Friendship } from "@/lib/social";
import { searchPlayersOptions, useSocialActions } from "@/lib/social-queries";
import { villageError } from "@/lib/village-queries";

export function FriendsPanel({ userId, friends }: { userId: string; friends: Friendship[] }) {
  const [input, setInput] = useState("");
  const [term, setTerm] = useState("");
  const [removing, setRemoving] = useState<Friendship | null>(null);
  const search = useQuery(searchPlayersOptions(term, userId));
  const actions = useSocialActions(userId);
  const incoming = friends.filter((f) => f.status === "pending" && f.recipient === userId);
  const outgoing = friends.filter((f) => f.status === "pending" && f.requester === userId);
  const accepted = friends.filter((f) => f.status === "accepted");
  const fail = (e: unknown) => toast.error(villageError(e));
  return (
    <aside className="min-w-0 space-y-7 border-t pt-6 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-xl font-bold"><UserPlus className="size-5 text-accent" /> Freunde hinzufügen</h2>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setTerm(input.trim()); }}><Input aria-label="Spielername suchen" placeholder="Spielername suchen" value={input} onChange={(e) => setInput(e.target.value)} maxLength={24} /><Button type="submit" variant="secondary" size="icon" aria-label="Suchen" title="Suchen" disabled={input.trim().length < 2}><Search /></Button></form>
        {term && <div aria-live="polite">
          {search.isFetching && <p className="text-sm text-muted-foreground">Suche läuft …</p>}
          {search.error && <p role="alert" className="text-sm text-destructive">Suche fehlgeschlagen. Versuch es erneut.</p>}
          {!search.isFetching && search.data?.length === 0 && <p className="text-sm text-muted-foreground">Keine Spieler gefunden.</p>}
          <ul className="divide-y">{search.data?.map((p) => {
            const state = relationship(friends, userId, p.user_id);
            return <li key={p.user_id} className="flex items-center justify-between gap-2 py-3"><span className="min-w-0 break-all text-sm font-semibold">{p.nickname}</span>{state === "none" ? <Button size="icon-sm" variant="soft" aria-label={`${p.nickname} hinzufügen`} title="Freundschaft anfragen" disabled={actions.request.isPending} onClick={() => actions.request.mutateAsync(p.user_id).then(() => toast.success("Anfrage gesendet")).catch(fail)}><UserPlus /></Button> : <span className="shrink-0 text-xs text-muted-foreground">{state === "friends" ? "Befreundet" : state === "incoming" ? "Anfrage erhalten" : "Angefragt"}</span>}</li>;
          })}</ul>
        </div>}
      </section>
      {incoming.length > 0 && <section><h3 className="mb-2 font-bold">Anfragen an dich <span className="text-accent">{incoming.length}</span></h3><ul className="divide-y">{incoming.map((f) => <li key={f.id} className="flex items-center gap-2 py-3"><span className="min-w-0 flex-1 break-all text-sm font-semibold">{f.nickname}</span><Button size="icon-sm" variant="soft" title="Annehmen" aria-label={`Anfrage von ${f.nickname} annehmen`} disabled={actions.respond.isPending} onClick={() => actions.respond.mutateAsync({ id: f.id, accept: true }).then(() => toast.success("Ihr seid jetzt befreundet")).catch(fail)}><Check /></Button><Button size="icon-sm" variant="ghost" title="Ablehnen" aria-label={`Anfrage von ${f.nickname} ablehnen`} disabled={actions.respond.isPending} onClick={() => actions.respond.mutateAsync({ id: f.id, accept: false }).catch(fail)}><X /></Button></li>)}</ul></section>}
      <section><h3 className="mb-2 font-bold">Deine Freunde <span className="text-muted-foreground">{accepted.length}</span></h3>{accepted.length === 0 && <p className="text-sm text-muted-foreground">Noch keine Freunde.</p>}<ul className="divide-y">{accepted.map((f) => <li key={f.id} className="flex items-center gap-3 py-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary font-display font-bold">{f.nickname.slice(0, 1).toUpperCase()}</span><span className="min-w-0 flex-1 break-all text-sm font-semibold">{f.nickname}</span><Button size="icon-sm" variant="ghost" title="Freund entfernen" aria-label={`${f.nickname} entfernen`} onClick={() => setRemoving(f)}><UserRoundMinus /></Button></li>)}</ul></section>
      {outgoing.length > 0 && <section><h3 className="mb-2 font-bold">Gesendete Anfragen</h3><ul className="divide-y">{outgoing.map((f) => <li key={f.id} className="flex items-center gap-2 py-3"><span className="min-w-0 flex-1 break-all text-sm text-muted-foreground">{f.nickname}</span><Button size="icon-sm" variant="ghost" title="Anfrage zurückziehen" aria-label={`Anfrage an ${f.nickname} zurückziehen`} disabled={actions.remove.isPending} onClick={() => actions.remove.mutateAsync(f.id).catch(fail)}><X /></Button></li>)}</ul></section>}
      <AlertDialog open={!!removing} onOpenChange={(o) => { if (!o) setRemoving(null); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{removing?.nickname} entfernen?</AlertDialogTitle><AlertDialogDescription>Ihr erscheint danach nicht mehr in der gegenseitigen Freunde-Rangliste.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Abbrechen</AlertDialogCancel><AlertDialogAction onClick={() => { if (removing) actions.remove.mutateAsync(removing.id).catch(fail); setRemoving(null); }}>Entfernen</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    </aside>
  );
}