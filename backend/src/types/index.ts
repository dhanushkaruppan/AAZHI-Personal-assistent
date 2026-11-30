export type VoiceId = 'echo' | 'alloy' | 'onyx' | 'nova' | 'shimmer' | 'fable';

export interface UserProfile {
  id: string;
  full_name: string;
  avatar_url?: string;
  assistant_name: string;
  assistant_voice: VoiceId;
  assistant_model: string;
  system_instructions: string;
  created_at?: string;
}

export interface AppIntegration {
  id: string;
  app_id: string;
  name: string;
  description: string;
  category: 'Productivity' | 'Communication' | 'Dev & Storage' | 'Social & Media' | 'Finance';
  icon: string;
  status: 'connected' | 'disconnected' | 'pending';
  connected_account?: string;
  actions_count?: number;
}

export interface Message {
  id: string;
  sender: 'user' | 'jarvis' | 'system' | 'tool';
  content: string;
  audio_url?: string;
  tool_calls?: Array<{
    name: string;
    arguments: Record<string, any>;
    status?: 'executing' | 'success' | 'failed';
    output?: any;
  }>;
  created_at: string;
}

export interface WorkflowAction {
  id: string;
  app_id: string;
  action_name: string;
  description: string;
  parameters: Record<string, any>;
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  trigger_type: 'voice_command' | 'scheduled' | 'event';
  trigger_phrase?: string;
  actions: WorkflowAction[];
  status: 'active' | 'paused';
  last_run?: string;
  execution_count: number;
  created_at: string;
}

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  mime_type: string;
  extracted_summary?: string;
  status: 'ready' | 'processing' | 'failed';
  created_at: string;
}
