import { NextResponse } from "next/server";
import { pdf } from "@react-pdf/renderer";
import CoverLetterPdf from "@/lib/pdf/CoverLetterPdf";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const resume = body.resume;
    const cover = body.cover;

    const doc = CoverLetterPdf({ resume, cover });
    const buffer = await pdf(doc).toBuffer();

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="cover-letter.pdf"`,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate cover PDF" },
      { status: 500 }
    );
  }
}