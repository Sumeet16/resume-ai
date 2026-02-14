import { NextResponse } from "next/server";
import { pdf } from "@react-pdf/renderer";
import ResumeCoverPdf from "@/lib/pdf/ResumePdf";
import type { ResumeData, CoverLetterData } from "@/lib/resumeSchema";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      resume: ResumeData;
      cover: CoverLetterData;
      fileName?: string;
    };

    const fileName = (body.fileName?.trim() || "resume-cover").replace(/[^a-z0-9-_]+/gi, "-");

    const doc = ResumeCoverPdf({ resume: body.resume, cover: body.cover });
    const buffer = await pdf(doc).toBuffer();

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}.pdf"`,
      },
    });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
