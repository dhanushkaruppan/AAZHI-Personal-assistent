-- ==============================================================================
-- AAZHI AI ASSISTANT - SUPABASE POSTGRESQL SCHEMA
-- Execute this script in your Supabase SQL Editor
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. PROFILES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  assistant_name TEXT DEFAULT 'AAZHI',
  assistant_voice TEXT DEFAULT 'echo', -- echo, alloy, onyx, nova, shimmer, fable
  assistant_model TEXT DEFAULT 'gpt-4o',
  system_instructions TEXT DEFAULT 'You are AAZHI, an advanced AI personal assistant inspired by Stark Industries. You are capable of executing actions across 150+ connected apps, browsing the web, managing workflows, and communicating naturally via voice and text. Keep responses concise, precise, and proactive.',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2. CONVERSATIONS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT DEFAULT 'New Interaction',
  mode TEXT DEFAULT 'voice', -- 'voice' or 'chat'
  summary TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. MESSAGES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sender TEXT NOT NULL, -- 'user', 'jarvis', 'system', 'tool'
  content TEXT NOT NULL,
  audio_url TEXT,
  tool_calls JSONB,
  tool_results JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 4. CONNECTED APPS & INTEGRATIONS (150+ Apps)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.connections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  app_id TEXT NOT NULL, -- e.g. 'gmail', 'googlecalendar', 'notion', 'slack', 'github'
  app_name TEXT NOT NULL,
  category TEXT DEFAULT 'Productivity',
  status TEXT DEFAULT 'disconnected', -- 'connected', 'disconnected', 'pending'
  connected_account TEXT, -- email or username
  auth_metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, app_id)
);

-- ------------------------------------------------------------------------------
-- 5. WORKFLOWS & AUTOMATIONS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.workflows (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  trigger_type TEXT DEFAULT 'voice_command', -- 'voice_command', 'scheduled', 'webhook'
  trigger_config JSONB DEFAULT '{}'::jsonb,
  actions JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT DEFAULT 'active', -- 'active', 'paused'
  last_run TIMESTAMPTZ,
  execution_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 6. KNOWLEDGE BASE & UPLOADED FILES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  size BIGINT DEFAULT 0,
  mime_type TEXT,
  storage_path TEXT,
  extracted_summary TEXT,
  status TEXT DEFAULT 'ready',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.files ENABLE ROW LEVEL SECURITY;

-- Profiles: users can select and update their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Conversations: users own their conversations
CREATE POLICY "Users can view own conversations" ON public.conversations
  FOR ALL USING (auth.uid() = user_id);

-- Messages: users own their messages
CREATE POLICY "Users can view own messages" ON public.messages
  FOR ALL USING (auth.uid() = user_id);

-- Connections: users own their connections
CREATE POLICY "Users can view own connections" ON public.connections
  FOR ALL USING (auth.uid() = user_id);

-- Workflows: users own their workflows
CREATE POLICY "Users can view own workflows" ON public.workflows
  FOR ALL USING (auth.uid() = user_id);

-- Files: users own their files
CREATE POLICY "Users can view own files" ON public.files
  FOR ALL USING (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- AUTO PROFILE CREATION ON USER SIGNUP
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ------------------------------------------------------------------------------
-- DEFAULT PRESET APPS FOR USER INITIALIZATION
-- ------------------------------------------------------------------------------
-- Insert default popular tools metadata
COMMENT ON TABLE public.connections IS 'Stores connected OAuth and API integrations via Composio or direct keys';
