# AI Assistant Setup Guide

This guide explains how to set up the Gemini LLM-powered AI Assistant feature for the MM App.

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      MM APP FRONTEND                             │
│                                                                  │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐    │
│  │ AI Assistant │────▶│ Supabase     │────▶│ Gemini API   │    │
│  │ Button/Modal │     │ Edge Func    │     │ (Google)     │    │
│  └──────────────┘     └──────────────┘     └──────────────┘    │
│                              │                                   │
│                              ▼                                   │
│                       ┌──────────────┐                          │
│                       │ PostgreSQL   │                          │
│                       │ (Supabase)   │                          │
│                       └──────────────┘                          │
└─────────────────────────────────────────────────────────────────┘
```

## 📋 Prerequisites

1. **Supabase Account** - Sign up at [supabase.com](https://supabase.com)
2. **Google AI Studio API Key** - Get from [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
3. **Supabase CLI** - Install from [supabase.com/docs/guides/cli](https://supabase.com/docs/guides/cli)

## 🚀 Setup Steps

### Step 1: Create Supabase Project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. Click "New Project"
3. Fill in project details:
   - **Name**: `mm-app-ai` (or your preference)
   - **Database Password**: Generate a strong password
   - **Region**: Choose closest to your users
4. Wait for project to provision (~2 minutes)

### Step 2: Get Project Credentials

1. Go to **Project Settings** → **API**
2. Copy these values:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **Anon Key**: `eyJhbGciOiJIUzI1NiIs...`

### Step 3: Configure Frontend

Edit `js/supabase-config.js` and replace the placeholder values:

```javascript
const SUPABASE_CONFIG = {
    url: 'https://YOUR_PROJECT_ID.supabase.co',  // Your Project URL
    anonKey: 'YOUR_ANON_KEY_HERE',                // Your Anon Key
    // ... rest of config
};
```

### Step 4: Create Database Schema

1. Go to **SQL Editor** in Supabase Dashboard
2. Run the following SQL:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User Profiles
CREATE TABLE public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    full_name TEXT,
    role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin', 'super_admin')),
    monthly_quota INTEGER DEFAULT 100,
    current_month_usage INTEGER DEFAULT 0,
    quota_reset_date TIMESTAMP WITH TIME ZONE DEFAULT (DATE_TRUNC('month', NOW()) + INTERVAL '1 month'),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Prompt Templates
CREATE TABLE public.prompt_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL CHECK (category IN (
        'chart_analysis', 'data_explanation', 'trend_prediction',
        'comparison', 'summary', 'custom'
    )),
    system_prompt TEXT NOT NULL,
    user_prompt_template TEXT,
    variables JSONB DEFAULT '[]'::jsonb,
    model_settings JSONB DEFAULT '{"model": "gemini-1.5-pro", "temperature": 0.7, "max_tokens": 2048}'::jsonb,
    is_active BOOLEAN DEFAULT true,
    is_default BOOLEAN DEFAULT false,
    usage_count INTEGER DEFAULT 0,
    created_by UUID REFERENCES public.user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Conversations
CREATE TABLE public.conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    chart_context JSONB NOT NULL,
    title TEXT,
    is_archived BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Conversation Messages
CREATE TABLE public.conversation_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    prompt_template_id UUID REFERENCES public.prompt_templates(id),
    tokens_used JSONB DEFAULT '{"prompt": 0, "completion": 0}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- LLM Usage Tracking
CREATE TABLE public.llm_usage (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    conversation_id UUID REFERENCES public.conversations(id) ON DELETE SET NULL,
    prompt_template_id UUID REFERENCES public.prompt_templates(id),
    model TEXT NOT NULL,
    prompt_tokens INTEGER DEFAULT 0,
    completion_tokens INTEGER DEFAULT 0,
    total_tokens INTEGER DEFAULT 0,
    chart_type TEXT,
    chart_name TEXT,
    response_time_ms INTEGER,
    status TEXT DEFAULT 'success' CHECK (status IN ('success', 'error', 'rate_limited')),
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- System Settings
CREATE TABLE public.system_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key TEXT UNIQUE NOT NULL,
    value JSONB NOT NULL,
    description TEXT,
    updated_by UUID REFERENCES public.user_profiles(id),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompt_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.llm_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own profile" ON public.user_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Anyone can read active prompts" ON public.prompt_templates FOR SELECT USING (is_active = true);
CREATE POLICY "Users can manage own conversations" ON public.conversations FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Users can manage own messages" ON public.conversation_messages FOR ALL USING (
    EXISTS (SELECT 1 FROM public.conversations WHERE id = conversation_id AND user_id = auth.uid())
);
CREATE POLICY "Users can view own usage" ON public.llm_usage FOR SELECT USING (user_id = auth.uid());

-- Auto-create user profile trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.user_profiles (id, email, full_name)
    VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Insert default prompt template
INSERT INTO public.prompt_templates (name, description, category, system_prompt, user_prompt_template, variables, is_default) VALUES
(
    'Market Size Analysis',
    'Analyze market size and growth charts',
    'chart_analysis',
    'You are a senior market research analyst. Provide clear, actionable insights from charts. Be specific with numbers, identify trends, highlight anomalies, and use business-appropriate language.',
    'Analyze this {{chart_type}} showing {{chart_title}}. Data: {{data_summary}}\n\nQuestion: {{user_question}}',
    '["chart_type", "chart_title", "data_summary", "user_question"]'::jsonb,
    true
);
```

### Step 5: Deploy Edge Functions

1. Install Supabase CLI:
   ```bash
   npm install -g supabase
   ```

2. Login and link project:
   ```bash
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   ```

3. Create the edge function folder structure:
   ```
   supabase/
   └── functions/
       └── llm-chat/
           └── index.ts
   ```

4. Copy the `llm-chat` function code (provided separately)

5. Deploy:
   ```bash
   supabase functions deploy llm-chat
   ```

### Step 6: Set API Keys

In Supabase Dashboard → **Project Settings** → **Edge Functions** → **Secrets**:

1. Add `GEMINI_API_KEY` = Your Google AI Studio API key
2. (Optional) Add `SERPER_API_KEY` for web search integration

Or via CLI:
```bash
supabase secrets set GEMINI_API_KEY=AIzaSy...your_key
```

## ✅ Verification

1. Open the MM App dashboard
2. Navigate to **Market Intel** → **Size & Growth**
3. Look for the **purple AI button** (🤖) in the top-right of the chart
4. Click to open the chat panel
5. Ask a question like "What are the key trends?"

## 🔧 Troubleshooting

### AI Button Not Appearing
- Check browser console for JavaScript errors
- Verify `ai-assistant.js` and `supabase-config.js` are loaded
- Ensure CSS file `ai-assistant.css` is linked

### "AI service not configured" Error
- Verify `SUPABASE_CONFIG.url` and `anonKey` are set correctly
- Check if Supabase project is active

### "Unauthorized" Error
- User authentication may be required
- Demo mode will work without auth (limited features)

### "Gemini API key not configured" Error
- Ensure `GEMINI_API_KEY` secret is set in Supabase Edge Functions
- Redeploy the edge function after setting secrets

## 📊 Usage & Quotas

- Default monthly quota: **100 questions per user**
- Admin quota: **1000 questions per month**
- Quota resets on the 1st of each month
- Usage tracked in `llm_usage` table

## 🔒 Security Notes

1. **Never expose API keys** in frontend code
2. All LLM calls go through Supabase Edge Functions
3. Row Level Security ensures users only see their own data
4. Admin functions require admin role verification

## 📁 Files Reference

| File | Purpose |
|------|---------|
| `js/supabase-config.js` | Supabase client configuration |
| `js/ai-assistant.js` | AI Assistant UI and logic |
| `css/ai-assistant.css` | AI Assistant styles |
| `supabase/functions/llm-chat/index.ts` | Edge function for Gemini API |
| `supabase/functions/admin-functions/index.ts` | Admin management functions |

## 🆘 Support

For issues or questions:
1. Check browser console for errors
2. Review Supabase Edge Function logs
3. Verify all configuration values are correct
