import OpenAI from "openai";
import { NextResponse } from "next/server";
import type { ResumeData, CoverLetterData } from "@/lib/resumeSchema";
import type { OneShotResponse } from "@/lib/oneShotTypes";

export const runtime = "nodejs";
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      resumeText: string;          // pasted resume text (raw)
      jobDescriptionText: string;  // pasted JD (raw)
      currentResume?: ResumeData;  // optional (if you want to keep existing)
    };

    const { resumeText, jobDescriptionText, currentResume } = body;

    const model = process.env.OPENAI_MODEL || "gpt-5-mini";

    // Strict output schema (full docs)
    const schema = {
      schema: {
        type: "object",
        additionalProperties: false,
        required: ["assistantMessage", "resume", "cover"],
        properties: {
          assistantMessage: { type: "string" },

          resume: {
            type: "object",
            additionalProperties: false,
            required: ["basics", "summary", "skills", "experience", "projects", "education"],
            properties: {
            basics: {
  type: "object",
  additionalProperties: false,
  required: ["fullName", "title", "email", "phone", "location", "links"],
  properties: {
    fullName: { type: "string" },
    title: { type: "string" },
    email: { type: "string" },
    phone: { type: "string" },
    location: { type: "string" },
    links: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["label", "url"],
        properties: {
          label: { type: "string" },
          url: { type: "string" },
        },
      },
    },
  },
},

              summary: { type: "string" },
              skills: { type: "array", items: { type: "string" } },

              experience: {
                type: "array",
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["company", "role", "location", "start", "end", "bullets"],
                  properties: {
                    company: { type: "string" },
                    role: { type: "string" },
                    location: { type: "string" },
                    start: { type: "string" },
                    end: { type: "string" },
                    bullets: { type: "array", items: { type: "string" } },
                  },
                },
              },

              projects: {
  type: "array",
  items: {
    type: "object",
    additionalProperties: false,
    required: ["name", "link", "bullets"],
    properties: {
      name: { type: "string" },
      link: { type: "string" }, // allow "" if not present
      bullets: { type: "array", items: { type: "string" } },
    },
  },
},

              education: {
                type: "array",
                items: {
                  type: "object",
                  additionalProperties: false,
required: ["school", "program", "location", "start", "end"],
                  properties: {
                    school: { type: "string" },
                    program: { type: "string" },
                    location: { type: "string" },
                    start: { type: "string" },
                    end: { type: "string" },
                  },
                },
              },
            },
          },

          cover: {
            type: "object",
            additionalProperties: false,
required: ["recipient", "company", "role", "paragraphs", "closing"],
            properties: {
              recipient: { type: "string" },
              company: { type: "string" },
              role: { type: "string" },
              paragraphs: { type: "array", items: { type: "string" } },
              closing: { type: "string" },
            },
          },
        },
      },
    };

    const instructions = `
You are a Canadian ATS resume + cover letter generator.

Goal:
- Tailor resume + cover letter to the provided Job Description.
- Keep Canadian ATS format (single column, simple headings, no tables, no emojis).
- Do NOT invent facts. Use only what appears in the resume text (and currentResume JSON if provided).
- If some detail is missing (like exact company dates), keep it as-is if present, otherwise use "—" or "Present" only if the resume text implies it.

Output MUST match the JSON schema.
`;

    const content: OpenAI.Responses.ResponseInputContent[] = [
      { type: "input_text", text: `Resume text:\n${resumeText}` } as const,
      { type: "input_text", text: `Job Description:\n${jobDescriptionText}` } as const,
    ];

    if (currentResume) {
      content.push({
        type: "input_text",
        text: `Current structured resume JSON (optional reference):\n${JSON.stringify(currentResume)}`,
      } as const);
    }

    const input: OpenAI.Responses.ResponseInput = [
      { type: "message", role: "user", content },
    ];

    const resp = await openai.responses.create({
      model,
      instructions,
      input,
      text: {
        format: {
          type: "json_schema",
          name: "resume_cover_one_shot",
          schema: schema.schema,
          strict: true,
        } as unknown as OpenAI.Responses.ResponseFormatTextJSONSchemaConfig,
      },
    });

    const raw = resp.output_text;
    if (!raw) throw new Error("No output_text returned from OpenAI.");

    const parsed = JSON.parse(raw) as OneShotResponse;
    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
