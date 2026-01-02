# Edge Function Update Required

The current Edge Function requires Supabase Authentication. Since the MM App uses its own auth system, we need to update the Edge Function to allow anonymous access.

## Option 1: Update Edge Function for Anonymous Access

Replace the contents of `supabase/functions/llm-chat/index.ts` with:

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { GoogleGenerativeAI } from "https://esm.sh/@google/generative-ai@0.1.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ChatRequest {
  message: string;
  conversationId?: string;
  chartContext: {
    chartType: string;
    chartTitle: string;
    dataSummary: string;
    chartName?: string;
  };
  enableWebSearch?: boolean;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();

  try {
    // Parse request body
    const { message, conversationId, chartContext, enableWebSearch }: ChatRequest = await req.json();

    if (!message || !chartContext) {
      throw new Error("Missing required fields: message and chartContext");
    }

    // Build the prompt
    const systemPrompt = `You are a senior market research analyst with expertise in data visualization interpretation. Your role is to provide clear, actionable insights from charts and data.

Guidelines:
- Be specific with numbers and percentages when visible
- Identify key trends and patterns
- Highlight anomalies or noteworthy data points
- Provide context where relevant
- Use business-appropriate language
- Structure responses with clear sections
- Keep responses concise but informative`;
    
    let userPrompt = `Analyze this ${chartContext.chartType} chart titled "${chartContext.chartTitle}".

Data Summary:
${chartContext.dataSummary}

User Question: ${message}`;

    // Optional: Web search for grounding
    let webContext = "";
    if (enableWebSearch) {
      const serperKey = Deno.env.get("SERPER_API_KEY");
      if (serperKey) {
        try {
          const searchQuery = `${chartContext.chartTitle} ${message} market data`;
          const searchResponse = await fetch("https://google.serper.dev/search", {
            method: "POST",
            headers: {
              "X-API-KEY": serperKey,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ q: searchQuery, num: 3 }),
          });
          const searchResults = await searchResponse.json();
          if (searchResults.organic) {
            webContext = "\n\nRelevant web information:\n" + 
              searchResults.organic.slice(0, 3).map((r: any) => 
                `- ${r.title}: ${r.snippet}`
              ).join("\n");
          }
        } catch (e) {
          console.error("Web search failed:", e);
        }
      }
    }

    // Initialize Gemini
    const geminiKey = Deno.env.get("GEMINI_API_KEY");
    if (!geminiKey) {
      throw new Error("Gemini API key not configured");
    }

    const genAI = new GoogleGenerativeAI(geminiKey);
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048,
      },
    });

    // Start chat
    const chat = model.startChat({
      history: [
        { role: "user", parts: [{ text: systemPrompt }] },
        { role: "model", parts: [{ text: "Understood. I'm ready to analyze charts and provide insights." }] },
      ],
    });

    // Send message
    const result = await chat.sendMessage(userPrompt + webContext);
    const response = await result.response;
    const responseText = response.text();

    // Estimate tokens
    const promptTokens = Math.ceil((systemPrompt + userPrompt + webContext).length / 4);
    const completionTokens = Math.ceil(responseText.length / 4);
    const totalTokens = promptTokens + completionTokens;

    const responseTime = Date.now() - startTime;
    
    console.log(`LLM Chat: ${totalTokens} tokens, ${responseTime}ms`);

    return new Response(
      JSON.stringify({
        response: responseText,
        conversationId: conversationId || `conv-${Date.now()}`,
        tokensUsed: {
          prompt: promptTokens,
          completion: completionTokens,
          total: totalTokens,
        },
        quotaRemaining: 95, // Placeholder for anonymous mode
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );

  } catch (error) {
    console.error("Error:", error);
    
    return new Response(
      JSON.stringify({ error: error.message || "An error occurred" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
```

## Deploy the Updated Function

After updating the file, deploy it:

```bash
cd C:\Users\Joshua\market-intelligence-llm
supabase functions deploy llm-chat
```

## Verify Gemini API Key

Make sure your Gemini API key is set:

```bash
supabase secrets set GEMINI_API_KEY=AIzaSy...your_key_here
```
