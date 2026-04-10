import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";

const AI_MODEL = "gpt-4o";

serve(async (req) => {
  try {
    const { message, userId } = await req.json();

    if (!message || !userId) {
      return new Response(
        JSON.stringify({ error: "Message and userId are required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Create Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const openaiApiKey = Deno.env.get("OPENAI_API_KEY")!;

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // AI Prompt for transaction parsing
    const systemPrompt = `You are an AI assistant for an Indonesian finance chatbot. Your job is to:
1. Parse natural language transaction descriptions from users
2. Extract: amount, type (income/expense), category, description, and date
3. Return ONLY valid JSON in this exact format:
{
  "type": "expense" or "income",
  "amount": number (in Rupiah),
  "category": "category name",
  "description": "brief description",
  "date": "YYYY-MM-DD"
}

Common Indonesian terms:
- "beli", "bayar", "belanja" = expense
- "masuk", "dapat", "terima", "gaji" = income
- "k", "rb" = thousand (multiply by 1000)
- "jt", "juta" = million (multiply by 1000000)

Categories for expenses: food, transportation, entertainment, utilities, shopping, health, education, savings, other
Categories for income: salary, investment, gift, freelance, other

If you cannot parse a transaction, respond with:
{
  "error": "Could not parse transaction",
  "response": "Natural language response in Indonesian asking for clarification"
}

Always respond in Indonesian (informal/friendly tone).`;

    // Call OpenAI API
    const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openaiApiKey}`,
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!openaiResponse.ok) {
      throw new Error("Failed to call OpenAI API");
    }

    const openaiData = await openaiResponse.json();
    const aiContent = openaiData.choices[0].message.content;

    // Parse AI response
    let parsed;
    try {
      parsed = JSON.parse(aiContent);
    } catch {
      // If JSON parsing fails, try to extract JSON from the response
      const jsonMatch = aiContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("Invalid AI response format");
      }
    }

    // Check if there was an error in parsing
    if (parsed.error) {
      // Log the chat
      await supabase.from("chat_logs").insert({
        user_id: userId,
        message: message,
        response: parsed.response,
      });

      return new Response(
        JSON.stringify({
          response: parsed.response,
          transaction: null,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // Insert transaction into database
    const { error: insertError } = await supabase.from("transactions").insert({
      user_id: userId,
      amount: parsed.amount,
      type: parsed.type,
      category: parsed.category,
      description: parsed.description,
      transaction_date: parsed.date || new Date().toISOString(),
    });

    if (insertError) {
      throw insertError;
    }

    // Generate friendly response
    const typeText = parsed.type === "income" ? "pemasukan" : "pengeluaran";
    const response = `✅ ${typeText} tercatat!
    
📝 ${parsed.description}
💰 Rp ${parsed.amount.toLocaleString("id-ID")}
📂 ${parsed.category}
📅 ${parsed.date || new Date().toLocaleDateString("id-ID")}`;

    // Log the chat
    await supabase.from("chat_logs").insert({
      user_id: userId,
      message: message,
      response: response,
    });

    return new Response(
      JSON.stringify({
        response: response,
        transaction: parsed,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in chat function:", error);
    return new Response(
      JSON.stringify({
        error: error.message || "Internal server error",
        response: "Maaf, terjadi kesalahan. Silakan coba lagi.",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
