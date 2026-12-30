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

    const openaiKey = process.env.OPENAI_API_KEY;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!openaiKey) {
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

    const aiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${openaiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        response_format: {type: "json_object"},
        temperature: 0.7,
        messages: [
          {
            role: "system",
            content: "You are a senior social media strategist. Create practical, original marketing content using only the business facts provided. Never invent awards, credentials, guarantees, prices, locations, testimonials, or claims. Return valid JSON only, with exactly these keys: post_concepts (array of exactly 12 objects with title, platform, hook, visual_direction), captions (array of exactly 12 strings), calendar (array of exactly 30 objects with day, post_type, topic, caption_number), campaign_ideas (array of exactly 5 objects with name, objective, execution). Keep each item specific to the business, audience, brand voice, and goals. Use caption_number values 1-12 where relevant. Do not include markdown fences."
          },
          {
            role: "user",
            content: "Create a tailored social media starter package from these business details:\n" + JSON.stringify(business)
          }
        ]
      }),
      cache: "no-store"
    });

    if (!aiResponse.ok) {
      const detail = await aiResponse.text();
      console.error("OpenAI generation failed", aiResponse.status, detail);
      return NextResponse.json(
        {error: "We couldn't generate your content preview right now. Please try again shortly."},
        {status: 502}
      );
    }

    const aiData = await aiResponse.json();
    const rawContent = aiData.choices?.[0]?.message?.content;
    if (typeof rawContent !== "string") {
      console.error("OpenAI returned no message content");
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
      return NextResponse.json({error: "The AI preview could not be read. Please submit again."}, {status: 502});
    }

    if (
      !Array.isArray(generatedContent.post_concepts) || generatedContent.post_concepts.length !== 12 ||
      !Array.isArray(generatedContent.captions) || generatedContent.captions.length !== 12 ||
      !Array.isArray(generatedContent.calendar) || generatedContent.calendar.length !== 30 ||
      !Array.isArray(generatedContent.campaign_ideas) || generatedContent.campaign_ideas.length !== 5
    ) {
      console.error("OpenAI returned an incomplete package");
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
    console.error("Intake and AI generation failed", error);
    return NextResponse.json(
      {error: "Something went wrong while preparing your package. Please try again."},
      {status: 500}
    );
  }
}
