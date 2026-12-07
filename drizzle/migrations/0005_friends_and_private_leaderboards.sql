CREATE TABLE public.profiles (
 user_id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
 nickname text NOT NULL,
 global_visible boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT profile_nickname_format CHECK (nickname ~ '^[A-Za-z0-9ÄÖÜäöüß_-]{3,24}$')
);
GRANT SELECT, INSERT ON public.profiles TO authenticated;
GRANT UPDATE (nickname, global_visible) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed in players read nicknames" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Players create own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Players edit own profile" ON public.profiles FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE UNIQUE INDEX profiles_nickname_unique ON public.profiles (lower(nickname));

CREATE TABLE public.friendships (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 requester uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
 recipient uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
 status text NOT NULL DEFAULT 'pending',
 created_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT friendship_not_self CHECK (requester <> recipient),
 CONSTRAINT friendship_status CHECK (status IN ('pending','accepted'))
);
GRANT SELECT ON public.friendships TO authenticated;
GRANT ALL ON public.friendships TO service_role;
ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants read own friendships" ON public.friendships FOR SELECT TO authenticated USING (auth.uid() IN (requester, recipient));
CREATE UNIQUE INDEX friendships_pair_unique ON public.friendships (least(requester,recipient), greatest(requester,recipient));
CREATE INDEX friendships_recipient_idx ON public.friendships (recipient);
CREATE INDEX friendships_requester_idx ON public.friendships (requester);

CREATE FUNCTION public.friend_request(_recipient uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Bitte melde dich an.'; END IF;
 IF _recipient = auth.uid() THEN RAISE EXCEPTION 'Du kannst dich nicht selbst hinzufügen.'; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid()) THEN RAISE EXCEPTION 'Wähle zuerst deinen Spielernamen.'; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE user_id = _recipient) THEN RAISE EXCEPTION 'Spieler nicht gefunden.'; END IF;
 INSERT INTO public.friendships(requester,recipient) VALUES(auth.uid(),_recipient) ON CONFLICT DO NOTHING;
END $$;
CREATE FUNCTION public.friend_respond(_id uuid, _accept boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Bitte melde dich an.'; END IF;
 IF _accept THEN
  UPDATE public.friendships SET status='accepted' WHERE id=_id AND recipient=auth.uid() AND status='pending';
 ELSE
  DELETE FROM public.friendships WHERE id=_id AND recipient=auth.uid() AND status='pending';
 END IF;
 IF NOT FOUND THEN RAISE EXCEPTION 'Diese Anfrage kannst du nicht beantworten.'; END IF;
END $$;
CREATE FUNCTION public.friend_remove(_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Bitte melde dich an.'; END IF;
 DELETE FROM public.friendships WHERE id=_id AND auth.uid() IN (requester,recipient);
 IF NOT FOUND THEN RAISE EXCEPTION 'Freundschaft nicht gefunden.'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.friend_request(uuid), public.friend_respond(uuid,boolean), public.friend_remove(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.friend_request(uuid), public.friend_respond(uuid,boolean), public.friend_remove(uuid) TO authenticated;

CREATE FUNCTION public.player_xp_internal(_uid uuid, _today date, _timezone text) RETURNS bigint LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE h record; d record; xp bigint := 0; run integer; total numeric; ratio numeric;
BEGIN
 FOR h IN SELECT id, direction, target, period, created_at FROM public.habits WHERE user_id=_uid AND archived=false LOOP
  IF h.period='daily' THEN
   run := 0;
   FOR d IN SELECT g::date AS day, e.value FROM generate_series((h.created_at AT TIME ZONE _timezone)::date::timestamp, _today::timestamp, interval '1 day') g LEFT JOIN public.habit_entries e ON e.habit_id=h.id AND e.entry_date=g::date AND e.user_id=_uid ORDER BY g LOOP
    IF (d.value IS NOT NULL AND ((h.direction='at_least' AND d.value >= h.target) OR (h.direction='at_most' AND d.value <= h.target))) OR (d.value IS NULL AND h.direction='at_most' AND d.day < _today) THEN
     run := run+1; xp := xp+10;
     IF run % 7 = 0 THEN xp := xp+25; END IF;
    ELSIF d.day <> _today THEN run := 0;
    END IF;
   END LOOP;
  ELSIF h.period='total' THEN
   SELECT COALESCE(sum(value),0) INTO total FROM public.habit_entries WHERE habit_id=h.id AND user_id=_uid;
   ratio := CASE WHEN h.target>0 THEN least(1,total/h.target) ELSE 0 END;
   xp := xp + floor(ratio*100)::bigint;
   IF total>=h.target THEN xp := xp+100; END IF;
  END IF;
 END LOOP;
 RETURN xp;
END $$;
REVOKE ALL ON FUNCTION public.player_xp_internal(uuid,date,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.player_xp_internal(uuid,date,text) TO service_role;

CREATE FUNCTION public.social_leaderboard(_scope text DEFAULT 'friends', _offset integer DEFAULT 0, _timezone text DEFAULT 'UTC') RETURNS TABLE(user_id uuid, nickname text, xp bigint, place bigint, total_count bigint) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Bitte melde dich an.'; END IF;
 IF _scope NOT IN ('friends','global') OR _offset<0 THEN RAISE EXCEPTION 'Ungültige Rangliste.'; END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_timezone_names WHERE name=_timezone) THEN RAISE EXCEPTION 'Ungültige Zeitzone.'; END IF;
 RETURN QUERY
 WITH players AS (
  SELECT p.user_id, p.nickname, public.player_xp_internal(p.user_id,(now() AT TIME ZONE _timezone)::date,_timezone) AS xp
  FROM public.profiles p WHERE (_scope='global' AND p.global_visible) OR (_scope='friends' AND (p.user_id=auth.uid() OR EXISTS(SELECT 1 FROM public.friendships f WHERE f.status='accepted' AND ((f.requester=auth.uid() AND f.recipient=p.user_id) OR (f.recipient=auth.uid() AND f.requester=p.user_id)))))
 ), ranked AS (
  SELECT p.*, dense_rank() OVER(ORDER BY p.xp DESC) AS place, count(*) OVER() AS total_count, row_number() OVER(ORDER BY p.xp DESC, lower(p.nickname),p.user_id) AS row_num FROM players p
 )
 SELECT r.user_id,r.nickname,r.xp,r.place,r.total_count FROM ranked r WHERE (r.row_num > _offset AND r.row_num <= _offset+25) OR r.user_id=auth.uid() ORDER BY r.xp DESC, lower(r.nickname), r.user_id;
END $$;
REVOKE ALL ON FUNCTION public.social_leaderboard(text,integer,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.social_leaderboard(text,integer,text) TO authenticated;