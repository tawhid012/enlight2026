import { test, expect } from "@playwright/test";

const ADMIN_EMAIL = "admin@enlightcoaching.in";
const ADMIN_PASS = "EnlightAdmin#2026";

test.describe("Enlight 2.0 - Security & Access Control", () => {
  test("blocks unauthenticated access to all admin APIs and pages", async ({ request, page }) => {
    const protectedEndpoints = [
      "/api/admin/overview",
      "/api/admin/students",
      "/api/admin/batches",
      "/api/admin/admissions",
      "/api/admin/fees",
    ];
    for (const ep of protectedEndpoints) {
      const res = await request.get(ep);
      expect(res.status(), `GET ${ep} must return 401`).toBe(401);
    }

    const postStudents = await request.post("/api/admin/students", {
      data: { full_name: "Unauthorized Test" },
    });
    expect(postStudents.status()).toBe(401);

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

test.describe("Enlight 2.0 - Public Website & Native Forms", () => {
  test("all public routes load, academic tabs work, and scholarship popup behaves properly", async ({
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

    // Check academic directory tabs on /academics
    await page.goto("/academics");
    const tabX = page.getByRole("tab", { name: "Class X" });
    await tabX.click();
    await expect(page.getByRole("tabpanel")).toContainText("Class X");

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

  test("submits native admission application and scholarship registration", async ({ page }) => {
    await page.goto("/admissions");
    await page.fill("#student_name", "Rohan Sharma");
    await page.selectOption("#class_applying_for", "Class VIII");
    await page.fill("#current_school", "Hailakandi Public School");
    await page.fill("#guardian_name", "Suresh Sharma");
    await page.fill("#guardian_phone", "9876543210");
    await page.check('input[type="checkbox"]');
    await page.click('button[type="submit"]');

    const confirm = page.getByTestId("admission-confirmation");
    await expect(confirm).toBeVisible();
    await expect(confirm).toContainText("ADM-");

    // Scholarship form
    await page.goto("/scholarship");
    await page.fill("#sch_student_name", "Ananya Roy");
    await page.fill("#sch_current_school", "MRC High School");
    await page.fill("#sch_current_class", "Class VII");
    await page.selectOption("#sch_applying_class", "Class VIII");
    await page.fill("#sch_guardian_name", "Dipak Roy");
    await page.fill("#sch_guardian_phone", "9876501234");
    await page.check('input[type="checkbox"]');
    await page.click('button[type="submit"]');

    const schConfirm = page.getByTestId("scholarship-confirmation");
    await expect(schConfirm).toBeVisible();
    await expect(schConfirm).toContainText("SCH-");
  });
});

test.describe("Enlight 2.0 - Admin Workflows & Financial Integrity", () => {
  test("admin login, student/admission conversion, idempotent fees, and PDF receipt", async ({
    page,
  }) => {
    await page.goto("/admin/login");
    await page.fill("#admin_email", ADMIN_EMAIL);
    await page.fill("#admin_password", ADMIN_PASS);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/admin$/);

    // Navigate to Admissions and convert Rohan Sharma to a student record
    await page.getByRole("button", { name: "Admissions" }).click();
    await expect(page.locator("table")).toContainText("Rohan Sharma");
    await page.getByRole("button", { name: "Convert to Student" }).first().click();
    await page.getByRole("button", { name: "Approve & Create Student" }).click();
    await expect(page.getByRole("status")).toContainText("converted into an active student");

    // Navigate to Students and verify student exists
    await page.getByRole("button", { name: "Students" }).click();
    await expect(page.locator("table")).toContainText("Rohan Sharma");

    // Navigate to Fees, generate monthly fees twice (verify idempotency), record partial & full payment, check PDF receipt
    await page.getByRole("button", { name: "Fees" }).click();
    await page.getByRole("button", { name: "Generate Monthly Fees" }).click();
    await expect(page.getByRole("status")).toContainText("Generated");

    await page.getByRole("button", { name: "Generate Monthly Fees" }).click();
    await expect(page.getByRole("status")).toContainText("Generated 0 fee record(s)");

    // Record partial payment (₹400 out of ₹1000)
    await page.getByRole("button", { name: "Record Payment" }).first().click();
    await page.fill('input[type="number"]', "400");
    await page.getByRole("button", { name: "Save Payment & Issue Receipt" }).click();
    await expect(page.getByRole("status")).toContainText("ENL-RCP-");

    // Verify PDF receipt endpoint returns valid PDF
    await page.getByRole("button", { name: "Payment History" }).click();
    const downloadLink = page.getByRole("link", { name: "Download PDF" }).first();
    const href = await downloadLink.getAttribute("href");
    expect(href).toBeTruthy();
    const pdfRes = await page.request.get(href!);
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
    const pdfBuf = await pdfRes.body();
    expect(pdfBuf.subarray(0, 5).toString("ascii")).toBe("%PDF-");
  });
});

test.describe("Enlight 2.0 - Responsive Layout Verification", () => {
  const viewports = [
    { name: "mobile", width: 375, height: 812 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "laptop", width: 1024, height: 768 },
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
        // Test mobile menu drawer opens & closes cleanly
        await page.getByRole("button", { name: "Open navigation menu" }).click();
        await expect(page.getByRole("dialog", { name: "Mobile navigation" })).toBeVisible();
        await page.getByRole("button", { name: "Close navigation menu" }).click();
        await expect(page.getByRole("dialog", { name: "Mobile navigation" })).toBeHidden();

        // Verify zero horizontal overflow across all internal public routes on mobile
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
