# Updated Edge Function with Settings Support

Replace your `supabase/functions/llm-chat/index.ts` with this version that accepts settings from the frontend:

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Default system prompt
const DEFAULT_SYSTEM_PROMPT = `You are a senior market research analyst with expertise in data visualization interpretation. Your role is to provide clear, actionable insights from charts and data.

Guidelines:
- Be specific with numbers and percentages when available
- Identify key trends and patterns
- Highlight anomalies or noteworthy data points
- Provide context where relevant
- Use business-appropriate language
- Structure responses with clear sections
- Keep responses concise but informative`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const geminiKey = Deno.env.get("GEMINI_API_KEY");
    
    if (!geminiKey) {
      throw new Error("GEMINI_API_KEY not found in secrets");
    }

    // Parse request with settings
    const { 
      message, 
      chartContext, 
      conversationId,
      enableWebSearch,
      settings = {} 
    } = await req.json();

    // Extract settings with defaults
    const {
      systemPrompt = DEFAULT_SYSTEM_PROMPT,
      userPromptTemplate,
      preferredModel = 'gemini-1.5-flash',
      temperature = 0.7,
      maxTokens = 1024,
      modelFallback = true
    } = settings;

    console.log('Request settings:', { preferredModel, temperature, maxTokens, modelFallback });

    // List available models
    const listUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${geminiKey}`;
    const listResponse = await fetch(listUrl);
    
    if (!listResponse.ok) {
      throw new Error(`API Key invalid: ${listResponse.status}`);
    }

    const modelsData = await listResponse.json();
    
    // Filter for generative models
    const generativeModels = modelsData.models?.filter((m: any) => 
      m.supportedGenerationMethods?.includes("generateContent")
    ) || [];

    // Build model priority list based on settings
    let modelsToTry = [];
    
    // Add preferred model first
    const preferredModelFull = `models/${preferredModel}`;
    if (generativeModels.some((m: any) => m.name === preferredModelFull)) {
      modelsToTry.push(preferredModelFull);
    }
    
    // Add fallback models if enabled
    if (modelFallback) {
      const fallbackModels = [
        "models/gemini-1.5-flash",
        "models/gemini-1.5-pro", 
        "models/gemini-pro",
        "models/gemini-1.0-pro",
        "models/gemini-2.0-flash",
      ].filter(m => 
        generativeModels.some((gm: any) => gm.name === m) && 
        !modelsToTry.includes(m)
      );
      modelsToTry = [...modelsToTry, ...fallbackModels];
    }

    if (modelsToTry.length === 0) {
      throw new Error("No generative models available");
    }

    console.log("Models to try:", modelsToTry);

    // Build the prompt
    let userPrompt;
    if (userPromptTemplate) {
      // Use template with variable replacement
      userPrompt = userPromptTemplate
        .replace(/\{\{chart_type\}\}/g, chartContext?.chartType || 'chart')
        .replace(/\{\{chart_title\}\}/g, chartContext?.chartTitle || 'Market Data')
        .replace(/\{\{data_summary\}\}/g, chartContext?.dataSummary || 'No data provided')
        .replace(/\{\{user_question\}\}/g, message)
        .replace(/\{\{therapy_area\}\}/g, chartContext?.therapyArea || '');
    } else {
      // Default prompt
      userPrompt = `Analyze this ${chartContext?.chartType || 'chart'} titled "${chartContext?.chartTitle || 'Market Data'}".

Data Summary:
${chartContext?.dataSummary || 'No specific data provided'}

Question: ${message}

Provide a concise, well-structured analysis.`;
    }

    // Combine system prompt and user prompt
    const fullPrompt = systemPrompt 
      ? `${systemPrompt}\n\n${userPrompt}`
      : userPrompt;

    // Try each model until one works
    let lastError = null;
    
    for (const modelName of modelsToTry) {
      try {
        console.log(`Trying ${modelName}...`);
        
        const generateUrl = `https://generativelanguage.googleapis.com/v1beta/${modelName}:generateContent?key=${geminiKey}`;
        
        const generateResponse = await fetch(generateUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: fullPrompt }] }],
            generationConfig: {
              temperature: temperature,
              maxOutputTokens: maxTokens,
            },
          }),
        });

        if (generateResponse.ok) {
          const result = await generateResponse.json();
          const responseText = result.candidates?.[0]?.content?.parts?.[0]?.text;
          
          if (responseText) {
            console.log(`Success with ${modelName}!`);
            
            return new Response(
              JSON.stringify({
                response: responseText,
                conversationId: conversationId || `conv-${Date.now()}`,
                model: modelName,
                quotaRemaining: 95,
              }),
              { headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }
        }
        
        if (generateResponse.status === 429) {
          console.log(`${modelName} rate limited, trying next...`);
          lastError = `Rate limited on ${modelName}`;
          continue;
        }
        
        const errorText = await generateResponse.text();
        console.log(`${modelName} failed: ${generateResponse.status}`);
        lastError = errorText;
        
      } catch (e) {
        console.log(`${modelName} error:`, e.message);
        lastError = e.message;
      }
    }

    throw new Error(`All models failed. ${lastError}`);

  } catch (error) {
    console.error("Error:", error.message);
    
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
```

## Deploy the Updated Function

```bash
cd C:\Users\Joshua\market-intelligence-llm
supabase functions deploy llm-chat
```
