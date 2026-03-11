import { generateText } from "ai"

export async function POST(req: Request) {
  const { entries } = await req.json()

  const recent = entries
    .slice(-10)
    .map((e: { mood: string; journal: string; date: string }) =>
      `${e.date}: ${e.mood}${e.journal ? ` - "${e.journal}"` : ""}`
    )
    .join("\n")

  const avg = entries.reduce((s: number, e: { moodValue: number }) => s + e.moodValue, 0) / entries.length

  const { text } = await generateText({
    model: "openai/gpt-4o-mini",
    prompt: `You're a wellness advisor for a mood tracking app. The user's average mood is ${avg.toFixed(1)} out of 5.

Recent entries:
${recent}

Give them a short friendly response (2-3 sentences) about their mood pattern, then suggest 3 things they can try today. Use numbered list for suggestions. Keep it short and warm.`,
  })

  return Response.json({ advice: text })
}
