ALTER POLICY "Signed in players read nicknames" ON public.profiles TO authenticated USING (user_id = (select auth.uid()));
CREATE FUNCTION public.search_player_names(_term text) RETURNS TABLE(user_id uuid, nickname text) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE term text := btrim(_term); escaped text;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Bitte melde dich an.'; END IF;
 IF term IS NULL OR char_length(term) < 2 OR char_length(term) > 24 THEN RETURN; END IF;
 escaped := replace(replace(replace(term, chr(92), chr(92)||chr(92)), '%', chr(92)||'%'), '_', chr(92)||'_');
 RETURN QUERY SELECT p.user_id, p.nickname FROM public.profiles p WHERE p.user_id <> auth.uid() AND p.nickname ILIKE '%'||escaped||'%' ESCAPE E'\\' ORDER BY lower(p.nickname), p.user_id LIMIT 20;
END $$;
CREATE FUNCTION public.friend_player_names() RETURNS TABLE(user_id uuid, nickname text) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Bitte melde dich an.'; END IF;
 RETURN QUERY SELECT p.user_id, p.nickname FROM public.profiles p WHERE p.user_id IN (
  SELECT f.recipient FROM public.friendships f WHERE f.requester = auth.uid()
  UNION SELECT f.requester FROM public.friendships f WHERE f.recipient = auth.uid()
 );
END $$;
REVOKE ALL ON FUNCTION public.search_player_names(text), public.friend_player_names() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_player_names(text), public.friend_player_names() TO authenticated;