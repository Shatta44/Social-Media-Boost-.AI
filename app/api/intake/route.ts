import {NextResponse} from "next/server";

export const maxDuration = 60;

type IntakeBody = Record<string, unknown>;

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as IntakeBody;
    const businessName = clean(body.business_name);
    const email = clean(body.email);
    const description = clean(body.business_description);

    if (!businessName || !email || !description) {
      return NextResponse.json(
        {error: "Please complete your business name, email, and business description."},
        {status: 400}
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({error: "Please enter a valid email address."}, {status: 400});
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    // This key is server-only. Never expose it with a NEXT_PUBLIC_ prefix.
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!geminiKey) {
      return NextResponse.json({error: "AI generation is not configured yet. Please try again later."}, {status: 503});
    }
    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json({error: "The customer form is not connected yet. Please try again later."}, {status: 503});
    }

    const allowed = [
      "contact_name", "industry", "website", "social_links", "target_audience",
      "services", "brand_voice", "content_goals", "special_offer"
    ];
    const business: Record<string, string> = {
      business_name: businessName,
      email,
      business_description: description
    };
    for (const key of allowed) {
      const value = clean(body[key]);
      if (value) business[key] = value;
    }

    const prompt = `You are a senior social media strategist. Create a practical, original social media starter package using only the business facts provided below. Never invent awards, credentials, guarantees, prices, locations, testimonials, or claims.

Return one valid JSON object only, with exactly these keys:
- post_concepts: array of exactly 12 objects, each with title, platform, hook, visual_direction (all strings)
- captions: array of exactly 12 strings
- calendar: array of exactly 30 objects, each with day (number 1 through 30), post_type, topic, caption_number (number 1 through 12)
- campaign_ideas: array of exactly 5 objects, each with name, objective, execution (all strings)

Make the content specific to the business, audience, brand voice, and goals. Make ideas practical for a small business. Do not use markdown fences or add text outside the JSON object.

Business details:
${JSON.stringify(business)}`;

    const models = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];
    let aiResponse: Response | null = null;
    let lastProviderError = "";

    // Use a bounded retry budget so transient 503/429 errors can recover
    // without exceeding the Vercel function's 60-second execution window.
    for (let modelIndex = 0; modelIndex < models.length; modelIndex++) {
      const model = models[modelIndex];
      const attemptsForModel = modelIndex === 0 ? 2 : 1;
      for (let attempt = 0; attempt < attemptsForModel; attempt++) {
        try {
          aiResponse = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": geminiKey
              },
              body: JSON.stringify({
                contents: [{role: "user", parts: [{text: prompt}]}],
                generationConfig: {
                  responseMimeType: "application/json",
                  temperature: 0.7,
                  maxOutputTokens: 10000
                }
              }),
              cache: "no-store",
              signal: AbortSignal.timeout(18000)
            }
          );

          if (aiResponse.ok) break;
          lastProviderError = await aiResponse.text();
          console.error("Gemini generation attempt failed", {
            model,
            status: aiResponse.status,
            attempt: attempt + 1,
            detail: lastProviderError.slice(0, 1200)
          });

          const retryable = [429, 500, 502, 503, 504].includes(aiResponse.status);
          if (!retryable) break;
          if (attempt + 1 < attemptsForModel) {
            await new Promise(resolve => setTimeout(resolve, 1200));
          }
        } catch (error) {
          lastProviderError = error instanceof Error ? error.message : String(error);
          console.error("Gemini request interrupted", {model, attempt: attempt + 1, error: lastProviderError});
          if (attempt + 1 < attemptsForModel) {
            await new Promise(resolve => setTimeout(resolve, 1200));
          }
        }
      }

      if (aiResponse?.ok) break;
      if (aiResponse && ![429, 500, 502, 503, 504].includes(aiResponse.status)) break;
      aiResponse = null;
    }

    if (!aiResponse?.ok) {
      console.error("All Gemini models/attempts failed", lastProviderError.slice(0, 1200));
      return NextResponse.json(
        {error: "Gemini is temporarily busy. We retried and tried a backup model, but could not generate your preview. Your form details were not charged. Please try again in a few minutes."},
        {status: 503}
      );
    }

    const aiData = await aiResponse.json();
    const rawContent = aiData.candidates?.[0]?.content?.parts
      ?.map((part: {text?: string}) => part.text ?? "")
      .join("");

    if (typeof rawContent !== "string" || !rawContent.trim()) {
      console.error("Gemini returned no message content", aiData.promptFeedback ?? null);
      return NextResponse.json({error: "The AI returned an incomplete preview. Please try again."}, {status: 502});
    }

    let generatedContent: {
      post_concepts: Array<{title: string; platform: string; hook: string; visual_direction: string}>;
      captions: string[];
      calendar: Array<{day: number; post_type: string; topic: string; caption_number: number}>;
      campaign_ideas: Array<{name: string; objective: string; execution: string}>;
    };
    try {
      generatedContent = JSON.parse(rawContent);
    } catch {
      console.error("Gemini returned invalid JSON");
      return NextResponse.json({error: "The AI preview could not be read. Please submit again."}, {status: 502});
    }

    if (
      !Array.isArray(generatedContent.post_concepts) || generatedContent.post_concepts.length !== 12 ||
      !Array.isArray(generatedContent.captions) || generatedContent.captions.length !== 12 ||
      !Array.isArray(generatedContent.calendar) || generatedContent.calendar.length !== 30 ||
      !Array.isArray(generatedContent.campaign_ideas) || generatedContent.campaign_ideas.length !== 5
    ) {
      console.error("Gemini returned an incomplete package");
      return NextResponse.json({error: "The AI created an incomplete package. Please try again."}, {status: 502});
    }

    const record: Record<string, unknown> = {
      ...business,
      package_status: "preview_ready",
      generated_content: generatedContent
    };

    const insertUrl = new URL("/rest/v1/customer_packages?select=id,package_status", supabaseUrl);
    const saveResponse = await fetch(insertUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": supabaseKey,
        "Authorization": `Bearer ${supabaseKey}`,
        "Prefer": "return=representation"
      },
      body: JSON.stringify(record),
      cache: "no-store"
    });

    if (!saveResponse.ok) {
      console.error("Supabase package insert failed", saveResponse.status, await saveResponse.text());
      return NextResponse.json(
        {error: "Your preview was generated, but we couldn't save it. Please try again shortly."},
        {status: 502}
      );
    }

    const savedRows = await saveResponse.json();
    const saved = Array.isArray(savedRows) ? savedRows[0] : null;
    return NextResponse.json({
      ok: true,
      package_id: saved?.id ?? null,
      package_status: saved?.package_status ?? "preview_ready",
      generated_content: generatedContent
    }, {status: 201});
  } catch (error) {
    console.error("Intake and Gemini generation failed", error);
    return NextResponse.json(
      {error: "Something went wrong while preparing your package. Please try again."},
      {status: 500}
    );
  }
}
