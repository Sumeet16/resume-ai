import OpenAI from "openai";
import { NextResponse } from "next/server";
import type { ResumeData, CoverLetterData } from "@/lib/resumeSchema";
import type { AIResponse } from "@/lib/patch";

export const runtime = "nodejs";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      userMessage: string;
      resume: ResumeData;
      cover: CoverLetterData;
      jobDescriptionText?: string;
    };

    const { userMessage, resume, cover, jobDescriptionText } = body;

    const model = process.env.OPENAI_MODEL || "gpt-5-mini";
const jsonSchema = {
  schema: {
    type: "object",
    additionalProperties: false,
    required: ["assistantMessage", "patch"],
    properties: {
      assistantMessage: { type: "string" },
      patch: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["op", "path", "value"],
          properties: {
            op: { type: "string", enum: ["set", "replace", "add", "remove"] },
            path: { type: "string" },
            value: {
              anyOf: [
                { type: "string" },
                { type: "number" },
                { type: "boolean" },
                { type: "object", additionalProperties: false },
                { type: "array", items: { type: "string" } },
                { type: "null" },
              ],
            },
          },
        },
      },
    },
  },
};


    const instructions = `
You edit a Canadian ATS-friendly resume and cover letter.

Rules:
- Do NOT invent facts (companies, degrees, dates, titles, achievements).
- If missing info, ask a short question in assistantMessage and return patch: [].
- Patch paths:
  - Resume: basics.fullName, basics.phone, basics.email, basics.location, basics.title, summary, skills, experience.0.bullets.1, etc.
  - Cover letter paths must start with cover. (cover.paragraphs.1, cover.closing, cover.company, cover.role)
- Keep output ATS-safe: simple text, no emojis, no tables.
Return ONLY JSON matching the schema.
`;

    // ✅ Build content with correct literal types
    const content: OpenAI.Responses.ResponseInputContent[] = [
      { type: "input_text", text: `User message:\n${userMessage}` } as const,
      { type: "input_text", text: `Current resume JSON:\n${JSON.stringify(resume)}` } as const,
      { type: "input_text", text: `Current cover JSON:\n${JSON.stringify(cover)}` } as const,
    ];

    if (jobDescriptionText && jobDescriptionText.trim().length > 0) {
      content.push(
        { type: "input_text", text: `Job description:\n${jobDescriptionText}` } as const
      );
    }

    // ✅ Correct Responses API input type
    const input: OpenAI.Responses.ResponseInput = [
      {
        type: "message",
        role: "user",
        content,
      },
    ];

    const resp = await openai.responses.create({
      model,
      instructions,
      input,
   text: {
  format: {
    type: "json_schema",
    name: "resume_edit_response",
    schema: jsonSchema.schema,
    strict: true,
  } as unknown as OpenAI.Responses.ResponseFormatTextJSONSchemaConfig,
},



    });

    const raw = resp.output_text;
    if (!raw) throw new Error("No output_text returned from OpenAI.");

    const parsed = JSON.parse(raw) as AIResponse;

    // Basic safety: ensure shape exists
    if (!parsed || typeof parsed.assistantMessage !== "string" || !Array.isArray(parsed.patch)) {
      throw new Error("Model returned invalid JSON shape.");
    }

    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
