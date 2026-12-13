const { generateTags: basicTags } = require("./tagService");

// Claude client sirf tab banta hai jab API key available ho.
// Key na ho to app crash nahi hota, simple keyword fallback chalta hai.
let client = null;
if (process.env.ANTHROPIC_API_KEY) {
  const Anthropic = require("@anthropic-ai/sdk");
  client = new Anthropic();
}

const MODEL = process.env.CLAUDE_MODEL || "claude-haiku-5-5";

async function askJSON(system, user) {
  const msg = await client.messages.create({
    model: MODEL,
    max_tokens: 300,
    system,
    messages: [{ role: "user", content: user }],
  });

  const text = msg.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("")
    .replace(/```json|```/g, "")
    .trim();

  const parsed = JSON.parse(text);
  return Array.isArray(parsed) ? parsed.map(String) : [];
}

// Item save hote hi AI tags: ["fashion", "red dress", "outfit"]
async function generateAITags(title, content, source, description = "") {
  const fallback = basicTags(`${title} ${description}`).slice(0, 6);
  if (!client) return fallback;

  try {
    const tags = await askJSON(
      "You tag saved content for a personal vault app. Return ONLY a JSON array of 3 to 6 short lowercase English tags. No other text.",
      `Source: ${source}\nTitle: ${title}\nDescription: ${description}\nLink: ${content}`
    );
    return tags.length ? tags : fallback;
  } catch (err) {
    console.error("AI tagging failed:", err.message);
    return fallback;
  }
}

// "red dress wali insta post dhundho" -> ["red dress", "dress", "outfit", "instagram"]
async function expandQuery(q) {
  if (!client) return [];

  try {
    return await askJSON(
      "The user searches their personal saved-items vault in Hinglish or English. Return ONLY a JSON array of up to 8 English keywords and synonyms that could match saved titles, tags or sources. Drop filler words like 'dhundho', 'wali', 'show me'. No other text.",
      q
    );
  } catch (err) {
    console.error("Query expansion failed:", err.message);
    return [];
  }
}

module.exports = { generateAITags, expandQuery };
