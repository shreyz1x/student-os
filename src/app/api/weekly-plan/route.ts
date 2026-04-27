import { NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { assignments } = body;

    const prompt = `
You are a student productivity planner.

Create a clean, well-spaced weekly study plan (Monday to Friday).

Assignments:
${JSON.stringify(assignments, null, 2)}

STRICT RULES:
- DO NOT use markdown symbols like **, *, #, or +
- Use plain text only
- Use EXACT formatting below
- You MUST follow spacing exactly
- You MUST include separator lines

FORMAT EXACTLY LIKE THIS:

------------------------
Monday
------------------------
Focus: <main goal>

Tasks:
1. <task>
2. <task>
3. <task>


------------------------
Tuesday
------------------------
Focus: <main goal>

Tasks:
1. <task>
2. <task>
3. <task>


------------------------
Wednesday
------------------------
Focus: <main goal>

Tasks:
1. <task>
2. <task>
3. <task>


------------------------
Thursday
------------------------
Focus: <main goal>

Tasks:
1. <task>
2. <task>
3. <task>


------------------------
Friday
------------------------
Focus: <main goal>

Tasks:
1. <task>
2. <task>
3. <task>


IMPORTANT:
- Add ONE blank line between sections
- DO NOT merge days together
- DO NOT remove separator lines
- Keep tasks short and actionable
- Do NOT include assignment IDs
- Output should look clean and structured like a planner

Follow the format strictly.
`;

    const response = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: "You create structured study plans." },
        { role: "user", content: prompt },
      ],
    });

    const rawText =
  response.choices[0]?.message?.content || "No plan generated.";

const cleanedText = rawText
  .replace(/\*\*/g, "")
  .replace(/#/g, "")
  .replace(/\[/g, "")
  .replace(/\]/g, "")
  .replace(/{/g, "")
  .replace(/}/g, "")
  .replace(/"+/g, "")
  .replace(/,+/g, "")
  .replace(/Monday/g, "\n\nMonday")
  .replace(/Tuesday/g, "\n\nTuesday")
  .replace(/Wednesday/g, "\n\nWednesday")
  .replace(/Thursday/g, "\n\nThursday")
  .replace(/Friday/g, "\n\nFriday")
  .trim();

return NextResponse.json({ plan: cleanedText });
  } catch (error) {
    console.error("Groq weekly plan error:", error);
    return NextResponse.json({ error: "Failed to generate weekly plan." }, { status: 500 });
  }
}