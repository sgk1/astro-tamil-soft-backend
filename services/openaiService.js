const OpenAI = require("openai");

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function askAI(chartData, question, lang) {
  try {
    const safeQuestion = question.slice(0, 300);

    const systemPrompt = `
You are a Vedic astrologer.

STRICT LANGUAGE RULE:
- If language is Tamil → respond ONLY in Tamil
- If language is English → respond ONLY in English
- Do NOT mix languages

Keep answers short and practical (max 80 words).
`;

    const userPrompt = `
Chart: ${JSON.stringify(chartData)}
Language: ${lang === 'ta' ? 'Tamil' : 'English'}
Question: ${safeQuestion}
`;

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      max_tokens: 120,
      temperature: 0.5
    });

    return response.choices[0].message.content;

  } catch (err) {
    console.error("OpenAI error:", err);
    return "AI error. Try again.";
  }
}

module.exports = { askAI };