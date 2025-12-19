// /app/api/list-gemini-models/route.ts
import { NextResponse } from "next/server";

export async function GET() {
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
  }

  // Use REST ListModels (works even if SDK misroutes)
  const url = "https://generativeai.googleapis.com/v1/models";
  try {
    const res = await fetch(`${url}?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const text = await res.text();
    let json: any;
    try { json = JSON.parse(text); } catch { json = text; }

    // Return provider response plus status so we can inspect available models
    return NextResponse.json({ status: res.status, ok: res.ok, body: json }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
