CREATE TABLE public.loopcast_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  storage_path text NOT NULL UNIQUE,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL,
  duration_seconds integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.loopcast_videos ENABLE ROW LEVEL SECURITY;
CREATE POLICY loopcast_videos_select_own ON public.loopcast_videos FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY loopcast_videos_insert_own ON public.loopcast_videos FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY loopcast_videos_update_own ON public.loopcast_videos FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY loopcast_videos_delete_own ON public.loopcast_videos FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX loopcast_videos_user_created_idx ON public.loopcast_videos (user_id, created_at DESC);

CREATE TABLE public.loopcast_destinations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  platform text NOT NULL,
  label text NOT NULL,
  server_url text NOT NULL,
  stream_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.loopcast_destinations ENABLE ROW LEVEL SECURITY;
CREATE POLICY loopcast_destinations_select_own ON public.loopcast_destinations FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY loopcast_destinations_insert_own ON public.loopcast_destinations FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY loopcast_destinations_update_own ON public.loopcast_destinations FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY loopcast_destinations_delete_own ON public.loopcast_destinations FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX loopcast_destinations_user_created_idx ON public.loopcast_destinations (user_id, created_at DESC);

CREATE POLICY loopcast_video_files_select_own ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'loopcast-videos' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY loopcast_video_files_insert_own ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'loopcast-videos' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY loopcast_video_files_update_own ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'loopcast-videos' AND (storage.foldername(name))[1] = (select auth.uid())::text) WITH CHECK (bucket_id = 'loopcast-videos' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY loopcast_video_files_delete_own ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'loopcast-videos' AND (storage.foldername(name))[1] = (select auth.uid())::text);