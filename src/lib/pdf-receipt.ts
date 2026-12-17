import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { formatDateIST, rupeesFromPaise } from "./utils";
import type { InstitutionSettings, MonthlyFee, Payment, Student } from "./types";

function formatPdfINR(paise: number): string {
  const rupees = rupeesFromPaise(paise);
  return `Rs. ${new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: rupees % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rupees)}`;
}

export async function generatePaymentReceiptPdf(params: {
  institution: InstitutionSettings;
  student: Student;
  fee: MonthlyFee;
  payment: Payment;
}): Promise<Uint8Array> {
  const { institution, student, fee, payment } = params;
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const navy = rgb(16 / 255, 44 / 255, 80 / 255);
  const blue = rgb(7 / 255, 84 / 255, 158 / 255);
  const gold = rgb(245 / 255, 197 / 255, 24 / 255);
  const ink = rgb(23 / 255, 35 / 255, 51 / 255);
  const muted = rgb(100 / 255, 116 / 255, 139 / 255);
  const border = rgb(226 / 255, 232 / 255, 240 / 255);
  const softBg = rgb(245 / 255, 247 / 255, 250 / 255);

  const { width, height } = page.getSize();

  // Header band
  page.drawRectangle({ x: 0, y: height - 110, width, height: 110, color: navy });
  page.drawRectangle({ x: 0, y: height - 114, width, height: 4, color: gold });

  page.drawText(institution.institution_name.toUpperCase(), {
    x: 48,
    y: height - 48,
    size: 18,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText(institution.address, {
    x: 48,
    y: height - 68,
    size: 9.5,
    font: fontRegular,
    color: rgb(0.84, 0.89, 0.96),
  });
  page.drawText(`Phone: ${institution.phone_primary}${institution.email ? ` | Email: ${institution.email}` : ""}`, {
    x: 48,
    y: height - 84,
    size: 9.5,
    font: fontRegular,
    color: rgb(0.84, 0.89, 0.96),
  });

  // Receipt Title & Number
  let y = height - 155;
  page.drawText("OFFICIAL FEE RECEIPT", {
    x: 48,
    y,
    size: 15,
    font: fontBold,
    color: navy,
  });
  page.drawText(`Receipt No: ${payment.receipt_number}`, {
    x: width - 230,
    y,
    size: 11,
    font: fontBold,
    color: blue,
  });
  y -= 18;
  page.drawText(`Payment Date: ${formatDateIST(payment.payment_date)}`, {
    x: width - 230,
    y,
    size: 10,
    font: fontRegular,
    color: muted,
  });

  // Student Details Box
  y -= 28;
  page.drawRectangle({
    x: 48,
    y: y - 92,
    width: width - 96,
    height: 92,
    color: softBg,
    borderColor: border,
    borderWidth: 1,
  });

  const drawRow = (label: string, val: string, xPos: number, yPos: number) => {
    page.drawText(label, { x: xPos, y: yPos, size: 9, font: fontBold, color: muted });
    page.drawText(val, { x: xPos, y: yPos - 14, size: 11, font: fontRegular, color: ink });
  };

  drawRow("STUDENT NAME", student.full_name, 64, y - 22);
  drawRow("STUDENT ID", student.student_code, 320, y - 22);
  drawRow("CLASS", student.class_label, 64, y - 60);
  drawRow("GUARDIAN", `${student.guardian_name} (${student.guardian_phone})`, 320, y - 60);

  // Payment Breakdown Table
  y -= 130;
  page.drawRectangle({ x: 48, y: y - 26, width: width - 96, height: 26, color: navy });
  page.drawText("DESCRIPTION", { x: 64, y: y - 17, size: 9.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("AMOUNT", { x: width - 140, y: y - 17, size: 9.5, font: fontBold, color: rgb(1, 1, 1) });

  const items: Array<[string, string]> = [
    [`Monthly Tuition Fee (${fee.billing_month})`, formatPdfINR(fee.original_amount_paise)],
    ["Approved Concession", `- ${formatPdfINR(fee.concession_paise)}`],
    ["Net Payable for Month", formatPdfINR(fee.final_payable_paise)],
    [`Amount Received (${payment.payment_method.toUpperCase().replace("_", " ")})`, formatPdfINR(payment.amount_paise)],
    ["Remaining Balance", formatPdfINR(fee.outstanding_paise)],
  ];

  let rowY = y - 26;
  for (const [desc, amt] of items) {
    rowY -= 28;
    page.drawLine({ start: { x: 48, y: rowY }, end: { x: width - 48, y: rowY }, thickness: 0.75, color: border });
    page.drawText(desc, { x: 64, y: rowY + 9, size: 10.5, font: fontRegular, color: ink });
    page.drawText(amt, { x: width - 140, y: rowY + 9, size: 10.5, font: fontBold, color: ink });
  }

  if (payment.transaction_ref) {
    rowY -= 30;
    page.drawText(`Transaction Reference: ${payment.transaction_ref}`, {
      x: 48,
      y: rowY,
      size: 9.5,
      font: fontRegular,
      color: muted,
    });
  }

  // Footer
  page.drawLine({ start: { x: 48, y: 90 }, end: { x: width - 48, y: 90 }, thickness: 0.75, color: border });
  page.drawText(
    "This is a computer-generated receipt issued by Enlight Coaching Centre.",
    { x: 48, y: 70, size: 9, font: fontRegular, color: muted }
  );

  return pdfDoc.save();
}
