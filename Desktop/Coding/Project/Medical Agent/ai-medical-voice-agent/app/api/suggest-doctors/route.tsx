import { openai } from "@/config/OpenAiModel";
import { AIDoctorAgents } from "@/shared/list";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { notes } = await req.json();

    if (!notes) {
      return NextResponse.json(
        { error: "Notes are required" },
        { status: 400 }
      );
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `
You are a medical triage assistant.

Available doctors:
${JSON.stringify(AIDoctorAgents)}

RULES:
- Return ONLY a JSON array
- No markdown
- No explanation
- No wrapping object
- Each item must match the structure of AIDoctorAgents
          `.trim(),
        },
        {
          role: "user",
          content: `User symptoms: ${notes}`,
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? "";

    const cleaned = raw
      .trim()
      .replace(/```json/gi, "")
      .replace(/```/g, "");

    let doctors: any[];

    try {
      doctors = JSON.parse(cleaned);
    } catch {
      console.error("Invalid JSON from model:", cleaned);
      return NextResponse.json(
        { error: "Invalid JSON returned by AI" },
        { status: 500 }
      );
    }

    if (!Array.isArray(doctors)) {
      return NextResponse.json(
        { error: "AI response was not an array" },
        { status: 500 }
      );
    }

    return NextResponse.json(doctors);
  } catch (e) {
    console.error("Suggest doctors API failed:", e);
    return NextResponse.json(
      { error: "Failed to suggest doctors" },
      { status: 500 }
    );
  }
}
