# 🤖 AAZHI AI Assistant — Connect 150+ Apps, Voice Control & Automate Everything

An enterprise-grade, autonomous AI personal assistant built on the architecture demonstrated in the tutorial by **The Blockchain Coders** (*"Build Your Own AI Assistant | Connect 150+ Apps, Voice Control & Automate Everything"*).

---

## ⚡ System Architecture

```mermaid
flowchart TD
    User([👤 User Voice & Text]) --> UI[🖥️ Next.js 14 Web / Mobile Frontend]
    
    subgraph Frontend ["Client Layer (App Router)"]
        UI --> ArcReactor[⚡ Arc Reactor Visualizer]
        UI --> VoiceEngine[🎙️ Web Speech & Google Gemini Voice]
        UI --> Console[💬 Neural Chat Console]
        UI --> WorkflowUI[🔄 Workflow Automation Hub]
    end

    subgraph Backend ["Server & API Routes"]
        VoiceEngine --> RealtimeAPI[/api/realtime]
        Console --> ChatAPI[/api/chat]
        WorkflowUI --> WorkflowAPI[/api/workflows]
    end

    subgraph Intelligence ["AI Brain & Tools"]
        ChatAPI --> Gemini[🧠 Google Gemini 1.5 Flash & Function Calling (Free Tier)]
        ChatAPI --> Composio[🔗 Composio Engine: 150+ Apps]
        ChatAPI --> Browserbase[🌐 Browserbase: Cloud Headless Browser]
    end

    subgraph Data ["Persistence & Security"]
        Composio --> ExternalApps[(Gmail, Calendar, Drive, Notion, Slack, GitHub)]
        ChatAPI --> Supabase[(🗄️ Supabase PostgreSQL & Auth)]
    end
```

---

## 🚀 Key Features

1. **Sub-Second Real-Time Voice Interface**:
   - Holographic Iron Man Arc Reactor audio wave visualizer.
   - Live speech recognition and voice response with customizable voices (`echo`, `alloy`, `nova`, `shimmer`, `onyx`).
2. **150+ Application Integrations (Composio Powered)**:
   - Connect Gmail, Google Calendar, Google Drive, Notion, Slack, GitHub, Twitter/X, and Instagram with OAuth 2.0.
   - Autonomous tool calling: AAZHI automatically invokes appropriate tools when spoken to or messaged.
3. **Autonomous Cloud Browser (Browserbase)**:
   - Gives AAZHI headless web browsing to inspect pages, read live web search results, or monitor competitors.
4. **Chained Multi-App Workflows**:
   - Multi-step pipelines (e.g. *"AAZHI, morning briefing"* checks Calendar -> filters Gmail -> speaks summary).
5. **Knowledge Base (RAG & Files)**:
   - Ingest documents, PDFs, and CSVs so AAZHI answers with personalized context.
6. **Supabase PostgreSQL & Auth**:
   - Profiles, conversation histories, connection tokens, and workflow definitions secured with Row Level Security (RLS).

---

## 🛠️ Step-by-Step Setup Guide

### 1. Prerequisites
- **Node.js**: v18.0.0+ or v20.0.0+ (Tested on v20.17.0)
- **Supabase Account**: [https://supabase.com](https://supabase.com) (Free tier supported)
- **Google Gemini API Key (100% Free)**: [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) (Free tier with 15 RPM, 1M TPM, 1,500 RPD, no credit card required)
- **Composio Account**: [https://composio.dev](https://composio.dev) (For 150+ app connectors)
- **Browserbase Account**: [https://browserbase.com](https://browserbase.com) (Optional for cloud web research)

---

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` inside the project root:

```bash
cp .env.example .env.local
```

Fill in your API credentials:
```env
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...

# Google Gemini (Free at https://aistudio.google.com/app/apikey)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.6-flash

# Composio (150+ Apps)
COMPOSIO_API_KEY=comp_yourComposioApiKeyHere

# Browserbase (Web Research)
BROWSERBASE_API_KEY=bb_yourBrowserbaseApiKeyHere
BROWSERBASE_PROJECT_ID=your-project-id
```

---

### 3. Initialize Supabase Database
1. Open your Supabase Project Dashboard.
2. Navigate to the **SQL Editor** tab on the left sidebar.
3. Open the file `supabase/schema.sql` from this repository.
4. Copy and paste the entire SQL script and click **Run**.
5. All necessary tables (`profiles`, `conversations`, `messages`, `connections`, `workflows`, `files`), RLS policies, and triggers will be created automatically.

---

### 4. Install Dependencies & Run Locally
In PowerShell or Terminal:

```bash
cd "C:\Users\dhanu\OneDrive\Documents\Default Project\AAZHI\backend"
npm install
npm run dev
```

Open your browser at:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 🌐 Production Deployment Walkthrough

### Option A: VPS with CloudPanel & PM2 (Tutorial Method)
1. **Prepare Code**:
   Zip your repository (excluding `node_modules` and `.next`).
2. **Server Setup**:
   On your VPS (Hostinger / DigitalOcean), install **CloudPanel** and create a **Node.js** site with Node 20 on port `3000`.
3. **Upload & Extract**:
   Upload `project.zip` to your site's `htdocs/<domain>` directory and extract it.
4. **Build & Start**:
   ```bash
   npm install
   npm run build
   pm2 start npm --name "aazhi" -- start
   pm2 save
   ```
5. **SSL & Supabase Redirects**:
   - In CloudPanel, click **SSL/TLS** -> Issue free **Let's Encrypt** certificate.
   - In Supabase, update **Authentication -> URL Configuration** to include `https://yourdomain.com/**`.

### Option B: Docker Container
```bash
docker-compose up -d --build
```

---

## 🎯 Example Voice Commands to Try
- *"AAZHI, what is on my schedule for today?"*
- *"AAZHI, send an email to sarah@example.com with the subject 'Project Update' saying we are on schedule."*
- *"AAZHI, create a Notion page titled 'AI Roadmap' with key milestones."*
- *"AAZHI, inspect https://news.ycombinator.com and give me the top headlines."*
- *"AAZHI, morning briefing."*
