import { test, expect } from "@playwright/test";

const ADMIN_EMAIL = "admin@enlightcoaching.in";
const ADMIN_PASS = "EnlightAdmin#2026";

// Minimal valid 1x1 PNG bytes for screenshot upload test
const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64"
);

test.describe("Enlight 2.0 - Security & Access Control", () => {
  test("blocks unauthenticated access to all admin APIs and pages", async ({ request, page }) => {
    const protectedEndpoints = [
      "/api/admin/overview",
      "/api/admin/students",
      "/api/admin/batches",
      "/api/admin/admissions",
      "/api/admin/fees",
      "/api/admin/scholarships/admit-card/00000000-0000-0000-0000-000000000000",
      "/api/admin/scholarships/proof?file=upi-test.png",
    ];
    for (const ep of protectedEndpoints) {
      const res = await request.get(ep);
      expect(res.status(), `GET ${ep} must return 401`).toBe(401);
    }

    const postStudents = await request.post("/api/admin/students", {
      data: { full_name: "Unauthorized Test" },
    });
    expect(postStudents.status()).toBe(401);

    const postAcademics = await request.post("/api/admin/academics", {
      data: { action: "create_subject", name: "Hack", code: "HCK" },
    });
    expect(postAcademics.status()).toBe(401);

    const postWebhook = await request.post("/api/webhooks/razorpay", {
      headers: { "x-razorpay-signature": "invalid" },
      data: { event: "payment.captured" },
    });
    expect(postWebhook.status()).toBe(401);

    const postCron = await request.post("/api/cron/reminders");
    expect(postCron.status()).toBe(401);

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});

test.describe("Enlight 2.0 - Public Website, Classes VI-XII & Scholarship UPI", () => {
  test("all public routes load, academic tabs (VI-XII) work, and scholarship popup behaves properly", async ({
    page,
  }) => {
    const routes = [
      "/",
      "/about",
      "/academics",
      "/admissions",
      "/scholarship",
      "/announcements",
      "/contact",
      "/privacy-policy",
    ];

    for (const route of routes) {
      const res = await page.goto(route);
      expect(res?.status(), `Route ${route} status`).toBe(200);
    }

    // Check academic directory tabs on /academics including Class XI (must NOT reuse VI-X subjects)
    await page.goto("/academics");
    await page.getByRole("tab", { name: "Class X", exact: true }).click();
    await expect(page.getByRole("tabpanel")).toContainText("Class X");

    await page.getByRole("tab", { name: "Class XI", exact: true }).click();
    await expect(page.getByRole("tabpanel")).toContainText("Senior Secondary");
    await expect(page.getByRole("tabpanel")).not.toContainText("English Grammar");

    // Scholarship popup appears on homepage after delay (~2s), dismisses with Escape, and does not reappear on reload in same session
    await page.goto("/");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible({ timeout: 6000 });
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await page.reload();
    await page.waitForTimeout(2500);
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("submits Class XII admission and scholarship registration with UPI proof", async ({
    page,
  }) => {
    await page.goto("/admissions");
    await page.fill("#student_name", "Rohan Sharma");
    await page.selectOption("#class_applying_for", "Class XII");
    await page.fill("#current_school", "Hailakandi Public School");
    await page.fill("#guardian_name", "Suresh Sharma");
    await page.fill("#guardian_phone", "9876543210");
    await page.check('input[type="checkbox"]');
    await page.click('button[type="submit"]');

    const confirm = page.getByTestId("admission-confirmation");
    await expect(confirm).toBeVisible();
    await expect(confirm).toContainText("ADM-");

    // Scholarship form with UPI intent link, QR code, and mandatory screenshot upload
    await page.goto("/scholarship");
    const upiLink = page.locator('a[href^="upi://pay"]');
    await expect(upiLink).toHaveAttribute(
      "href",
      "upi://pay?pa=8011422499-3%40ybl&pn=Enlight%20Coaching%20Centre&am=50.00&cu=INR&tn=Scholarship%20Registration"
    );
    await expect(page.locator('img[alt*="Scan UPI QR"]')).toBeVisible();

    await page.fill("#sch_student_name", "Ananya Roy");
    await page.fill("#sch_current_school", "MRC High School");
    await page.fill("#sch_current_class", "Class VII");
    await page.selectOption("#sch_applying_class", "Class VIII");
    await page.fill("#sch_guardian_name", "Dipak Roy");
    await page.fill("#sch_guardian_phone", "9876501234");
    await page.fill("#sch_whatsapp_number", "9876501234");

    await page.setInputFiles("#sch_proof_upload", {
      name: "upi-proof.png",
      mimeType: "image/png",
      buffer: TINY_PNG,
    });
    await expect(page.locator("text=Screenshot Uploaded")).toBeVisible();

    await page.check('input[type="checkbox"]');
    await page.click('button[type="submit"]');

    const schConfirm = page.getByTestId("scholarship-confirmation");
    await expect(schConfirm).toBeVisible();
    await expect(schConfirm).toContainText("SCH-");
    await expect(schConfirm).toContainText("Pending Administrator Verification");
  });
});

test.describe("Enlight 2.0 - Admin Workflows, Admit Card & Senior Secondary Streams", () => {
  test("admin verifies scholarship payment -> generates admit card, configures XI-XII stream, converts admission & issues fee PDF", async ({
    page,
  }) => {
    await page.goto("/admin/login");
    await page.fill("#admin_email", ADMIN_EMAIL);
    await page.fill("#admin_password", ADMIN_PASS);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/admin$/);

    // 1. Verify Scholarship UPI Payment & Download PDF Admit Card
    await page.getByRole("button", { name: "Scholarship", exact: true }).click();
    await page.getByRole("button", { name: "Applications" }).click();
    await expect(page.locator("table")).toContainText("Ananya Roy");

    await page.getByRole("button", { name: "Approve & Issue Admit Card" }).first().click();
    await expect(page.getByRole("status")).toContainText("ENL-AC-");

    const admitLink = page.getByRole("link", { name: "Download Admit Card" }).first();
    const admitHref = await admitLink.getAttribute("href");
    expect(admitHref).toBeTruthy();
    const admitRes = await page.request.get(admitHref!);
    expect(admitRes.status()).toBe(200);
    expect(admitRes.headers()["content-type"]).toContain("application/pdf");
    expect((await admitRes.body()).subarray(0, 5).toString("ascii")).toBe("%PDF-");

    // 2. Enable Science Stream for Senior Secondary in Batches module
    await page.getByRole("button", { name: "Batches" }).click();
    const scienceCheckbox = page.getByRole("checkbox", { name: /^Science / });
    await scienceCheckbox.click();
    await expect(page.getByRole("status")).toContainText("Science stream enabled");

    // 3. Admissions conversion & Fee PDF receipt
    await page.getByRole("button", { name: "Admissions" }).click();
    await expect(page.locator("table")).toContainText("Rohan Sharma");
    await page.getByRole("button", { name: "Convert to Student" }).first().click();
    await page.getByRole("button", { name: "Approve & Create Student" }).click();
    await expect(page.getByRole("status")).toContainText("converted into an active student");

    await page.getByRole("button", { name: "Fees" }).click();
    await page.getByRole("button", { name: "Generate Monthly Fees" }).click();
    await expect(page.getByRole("status")).toContainText("Generated");

    await page.getByRole("button", { name: "Generate Monthly Fees" }).click();
    await expect(page.getByRole("status")).toContainText("Generated 0 fee record(s)");

    await page.getByRole("button", { name: "Record Payment" }).first().click();
    await page.fill('input[type="number"]', "400");
    await page.getByRole("button", { name: "Save Payment & Issue Receipt" }).click();
    await expect(page.getByRole("status")).toContainText("ENL-RCP-");

    await page.getByRole("button", { name: "Payment History" }).click();
    const downloadLink = page.getByRole("link", { name: "Download PDF" }).first();
    const href = await downloadLink.getAttribute("href");
    expect(href).toBeTruthy();
    const pdfRes = await page.request.get(href!);
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
    expect((await pdfRes.body()).subarray(0, 5).toString("ascii")).toBe("%PDF-");
  });
});

test.describe("Enlight 2.0 - Responsive Layout Verification", () => {
  const viewports = [
    { name: "small-mobile", width: 320, height: 568 },
    { name: "mobile", width: 375, height: 812 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "laptop", width: 1024, height: 768 },
    { name: "hd-laptop", width: 1280, height: 800 },
    { name: "desktop", width: 1440, height: 900 },
    { name: "large-desktop", width: 1920, height: 1080 },
  ];

  for (const vp of viewports) {
    test(`no horizontal overflow at ${vp.name} (${vp.width}px)`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/");
      await page.screenshot({
        path: `test-results/screenshots/home-${vp.name}-${vp.width}px.png`,
        fullPage: vp.width === 1440 || vp.width === 375,
      });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow, `Horizontal overflow detected at ${vp.width}px`).toBe(false);

      if (vp.width === 375) {
        await page.getByRole("button", { name: "Open navigation menu" }).click();
        await expect(page.getByRole("dialog", { name: "Mobile navigation" })).toBeVisible();
        await page.getByRole("button", { name: "Close navigation menu" }).click();
        await expect(page.getByRole("dialog", { name: "Mobile navigation" })).toBeHidden();

        const mobileRoutes = ["/about", "/academics", "/admissions", "/scholarship", "/announcements", "/contact", "/privacy-policy"];
        for (const r of mobileRoutes) {
          await page.goto(r);
          const routeOverflow = await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth
          );
          expect(routeOverflow, `Horizontal overflow on ${r} at 375px`).toBe(false);
        }
        await page.goto("/scholarship");
        await page.screenshot({ path: "test-results/screenshots/scholarship-mobile-375px.png", fullPage: true });
      }
    });
  }
});
