GRANT SELECT, INSERT, UPDATE, DELETE ON public.loopcast_videos, public.loopcast_destinations TO authenticated;
GRANT ALL ON public.loopcast_videos, public.loopcast_destinations TO service_role;

CREATE TABLE public.loopcast_stream_setups (
  user_id uuid PRIMARY KEY,
  video_id uuid REFERENCES public.loopcast_videos(id) ON DELETE SET NULL,
  destination_id uuid REFERENCES public.loopcast_destinations(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX loopcast_stream_setups_video_id_idx ON public.loopcast_stream_setups (video_id);
CREATE INDEX loopcast_stream_setups_destination_id_idx ON public.loopcast_stream_setups (destination_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.loopcast_stream_setups TO authenticated;
GRANT ALL ON public.loopcast_stream_setups TO service_role;
ALTER TABLE public.loopcast_stream_setups ENABLE ROW LEVEL SECURITY;
CREATE POLICY loopcast_stream_setups_select_own ON public.loopcast_stream_setups FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY loopcast_stream_setups_insert_own ON public.loopcast_stream_setups FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY loopcast_stream_setups_update_own ON public.loopcast_stream_setups FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY loopcast_stream_setups_delete_own ON public.loopcast_stream_setups FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));