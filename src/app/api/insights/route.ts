import { NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { totalAssignments, completed, inProgress, notStarted, byPriority } = body;

    const prompt = `
You are an academic productivity coach.

A student has:
- Total: ${totalAssignments}
- Completed: ${completed}
- In progress: ${inProgress}
- Not started: ${notStarted}
- Priority: ${JSON.stringify(byPriority)}

Write a short (3–5 sentence) actionable insight.
    `;

    const response = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: "You are a helpful academic assistant." },
        { role: "user", content: prompt },
      ],
    });

    const text =
      response.choices[0]?.message?.content || "No insight generated.";

    return NextResponse.json({ insight: text });
  } catch (error) {
    console.error("Groq insights error:", error);
    return NextResponse.json({ error: "Failed to generate insights." }, { status: 500 });
  }
}