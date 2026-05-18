import Groq from "groq-sdk";

export type ModerationResult = {
  status: "SAFE" | "BLOCKED";
  reason?: string;
};

export const checkContentModeration = async (
  text: string,
): Promise<ModerationResult> => {
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

  try {
    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-safeguard-20b",
      temperature: 0, // important for moderation
      messages: [
        {
          role: "system",
          content: `
You are a content moderation system for a Pakistani legal forum.

Classify content strictly as one of:
SAFE
BLOCKED

BLOCKED if:
- Harassment
- Hate speech
- Threats
- Encouraging violence
- Illegal advice
- Victim blaming
- Misleading legal information

Respond with ONLY one word.
`,
        },
        {
          role: "user",
          content: text,
        },
      ],
    });

    const output = response.choices[0]?.message?.content?.trim().toUpperCase();

    if (output === "BLOCKED") {
      return { status: "BLOCKED" };
    }

    return { status: "SAFE" };
  } catch (error) {
    console.error("Moderation error:", error);

    // Fail-safe approach
    return { status: "BLOCKED" };
  }
};
