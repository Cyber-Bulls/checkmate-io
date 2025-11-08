-- Add monitors table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.monitors (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('http', 'https', 'ping', 'port', 'keyword')),
  status TEXT NOT NULL DEFAULT 'checking' CHECK (status IN ('up', 'down', 'checking', 'paused')),
  uptime DECIMAL DEFAULT 100.0,
  response_time INTEGER DEFAULT 0,
  last_checked TIMESTAMPTZ,
  interval INTEGER NOT NULL DEFAULT 60,
  method TEXT NOT NULL DEFAULT 'GET' CHECK (method IN ('GET', 'POST', 'HEAD', 'OPTIONS')),
  expected_status TEXT NOT NULL DEFAULT '200',
  timeout INTEGER NOT NULL DEFAULT 30,
  headers JSONB DEFAULT '[]'::jsonb,
  body TEXT,
  keyword TEXT,
  ssl_check BOOLEAN DEFAULT false,
  ssl_expiry_days INTEGER DEFAULT 30,
  paused_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Add monitor_checks table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.monitor_checks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  monitor_id UUID REFERENCES public.monitors(id) ON DELETE CASCADE NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT now() NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('up', 'down', 'degraded')),
  response_time INTEGER,
  status_code INTEGER,
  region TEXT,
  error_message TEXT,
  duration INTEGER,
  ssl_valid BOOLEAN,
  ssl_expiry_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Add alert_channels table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.alert_channels (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('email', 'slack', 'webhook', 'discord', 'telegram', 'whatsapp', 'sms')),
  enabled BOOLEAN DEFAULT true,
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Add status_pages table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.status_pages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  is_public BOOLEAN DEFAULT true,
  monitors JSONB DEFAULT '[]'::jsonb,
  custom_domain TEXT,
  branding JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Add incidents table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.incidents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  monitor_id UUID REFERENCES public.monitors(id) ON DELETE CASCADE NOT NULL,
  start_time TIMESTAMPTZ DEFAULT now() NOT NULL,
  end_time TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'ongoing' CHECK (status IN ('ongoing', 'resolved')),
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.monitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monitor_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alert_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.status_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incidents ENABLE ROW LEVEL SECURITY;

-- RLS Policies for monitors
CREATE POLICY "Users can view their own monitors" ON public.monitors
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own monitors" ON public.monitors
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own monitors" ON public.monitors
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own monitors" ON public.monitors
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for monitor_checks
CREATE POLICY "Users can view checks for their monitors" ON public.monitor_checks
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.monitors
      WHERE monitors.id = monitor_checks.monitor_id
      AND monitors.user_id = auth.uid()
    )
  );

CREATE POLICY "System can insert monitor checks" ON public.monitor_checks
  FOR INSERT WITH CHECK (true);

-- RLS Policies for alert_channels
CREATE POLICY "Users can view their own alert channels" ON public.alert_channels
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own alert channels" ON public.alert_channels
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own alert channels" ON public.alert_channels
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own alert channels" ON public.alert_channels
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for status_pages
CREATE POLICY "Users can view their own status pages" ON public.status_pages
  FOR SELECT USING (auth.uid() = user_id OR is_public = true);

CREATE POLICY "Users can create their own status pages" ON public.status_pages
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own status pages" ON public.status_pages
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own status pages" ON public.status_pages
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for incidents
CREATE POLICY "Users can view incidents for their monitors" ON public.incidents
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.monitors
      WHERE monitors.id = incidents.monitor_id
      AND monitors.user_id = auth.uid()
    )
  );

CREATE POLICY "System can manage incidents" ON public.incidents
  FOR ALL USING (true) WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_monitors_user_id ON public.monitors(user_id);
CREATE INDEX IF NOT EXISTS idx_monitors_status ON public.monitors(status);
CREATE INDEX IF NOT EXISTS idx_monitor_checks_monitor_id ON public.monitor_checks(monitor_id);
CREATE INDEX IF NOT EXISTS idx_monitor_checks_timestamp ON public.monitor_checks(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_incidents_monitor_id ON public.incidents(monitor_id);
CREATE INDEX IF NOT EXISTS idx_alert_channels_user_id ON public.alert_channels(user_id);
CREATE INDEX IF NOT EXISTS idx_status_pages_slug ON public.status_pages(slug);

-- Enable realtime for monitor_checks
ALTER PUBLICATION supabase_realtime ADD TABLE public.monitor_checks;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updated_at
CREATE TRIGGER update_monitors_updated_at BEFORE UPDATE ON public.monitors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_alert_channels_updated_at BEFORE UPDATE ON public.alert_channels
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_status_pages_updated_at BEFORE UPDATE ON public.status_pages
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_incidents_updated_at BEFORE UPDATE ON public.incidents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();