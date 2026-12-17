import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getAdminBundle } from "@/lib/repository";
import { generateScholarshipAdmitCardPdf } from "@/lib/pdf-admit-card";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ applicationId: string }> }
) {
  try {
    await requireAdmin();
    const { applicationId } = await context.params;
    const bundle = await getAdminBundle();

    const application = bundle.scholarship_applications.find(
      (a) => a.id === applicationId
    );
    if (!application) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }
    if (application.payment_status !== "verified" || !application.admit_card_number) {
      return NextResponse.json(
        { error: "Admit card is only available after payment verification." },
        { status: 400 }
      );
    }

    const exam = bundle.scholarship_exams.find((e) => e.id === application.exam_id);
    if (!exam) {
      return NextResponse.json({ error: "Examination not found." }, { status: 404 });
    }

    const pdfBytes = await generateScholarshipAdmitCardPdf({
      institution: bundle.institution_settings,
      exam,
      application,
    });

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${application.admit_card_number}.pdf"`,
      },
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate admit card." },
      { status: 500 }
    );
  }
}
