# Enlight Coaching Centre — Administrator User Guide

Welcome to the **Enlight 2.0 Admin Dashboard** (`/admin`). This guide explains every routine operation for non-technical administrators—no code or database edits are required.

---

## 1. Signing In
1. Go to `/admin/login`.
2. Enter your authorized administrator email and password.
3. Click **Sign In to Dashboard**. Use **Sign Out** in the sidebar footer when finished on a shared computer.

---

## 2. Overview Module
Displays live metrics calculated directly from the database:
- **Active Students**, **Active Batches**, **Fees Collected (Current Month)**, and **Outstanding Fees**.
- **Quick Actions** to jump directly to adding a student, creating a batch, recording a fee payment, or managing scholarship examinations.
- **Phone Discrepancy Alert:** If the legacy contact number banner appears, visit **Settings** to confirm the official public phone number.

---

## 3. Admissions Module
1. Review online applications (`New`, `Under Review`, `Approved`, `Rejected`).
2. Click **Add Walk-in Application** to record in-person enquiries.
3. To enroll an applicant, click **Convert to Student**, choose their assigned **Batch** and **Monthly Fee (INR)**, and click **Approve & Create Student**. The system prevents duplicate student creation automatically.

---

## 4. Students Module
- **Add / Edit:** Click **Add Student** or **View / Manage** on any row to edit details, transfer batches, or change status (`Active`, `Inactive`, `Archived`).
- **Search & Filter:** Filter by name, Student ID (`ENL-2026-...`), phone, class (`Class VI`–`Class XII`), batch, or status.
- **Export CSV:** Click **Export CSV** to download the currently filtered student list.

---

## 5. Batches & Senior Secondary Streams (Classes VI–XII)
- **Create Batch:** Set batch name, class (`Class VI`–`Class XII`), start/end times, class days, capacity, and monthly fee. Schedule conflicts within the same class and days are blocked automatically.
- **Archive Batch:** Batches with active students cannot be archived until students are transferred.
- **Senior Secondary Streams (Classes XI & XII):** Toggle **Science**, **Commerce**, or **Arts / Humanities**, add new subjects (e.g., Physics, Accountancy), and click subject pills to map them independently to Class XI and Class XII. Only enabled streams appear on the public website.

---

## 6. Fees Module (4 Internal Tabs)
- **Generate Monthly Fees:** Select the billing month (`YYYY-MM`) and click **Generate Monthly Fees**. Duplicate generation for the same student and month is prevented.
- **Record Offline Payment:** Under **Fee Dues**, click **Record Payment**, select `Cash`, `UPI`, or `Bank Transfer`, enter the amount (supports partial payments), and save.
- **PDF Receipts:** Under **Payment History**, click **Download PDF** to download the official receipt (`ENL-RCP-...`).
- **Reminders:** Under **Reminders**, select unpaid students and click **Send Selected Reminders** (logs manual outreach if automated WhatsApp/SMS is not configured).

---

## 7. Scholarship Module (3 Internal Tabs)
1. **Examinations:** Create free (`0` INR) or paid (`₹50` INR) examinations, set eligible classes, deadlines, venue, and UPI settings (`upi_id`, `upi_recipient_name`, `upi_payment_note`). Confirm the registered UPI recipient checkbox before live collection.
2. **Applications (Manual UPI Verification & Admit Cards):**
   - Click **View Screenshot** and check the **UPI Transaction Ref** (if provided) against your bank/UPI statement.
   - Click **Approve & Issue Admit Card** only after verifying funds were received.
   - Click **Download Admit Card** to save the generated PDF (`ENL-AC-...`), then click **Share on WhatsApp** to open the guardian's WhatsApp chat and attach the PDF manually.
3. **Popup Settings:** Enable/disable the homepage scholarship popup, upload/replace the poster image, set start/end dates and appearance delay, preview, and save.

---

## 8. Announcements & Website Module
- **Announcements:** Publish notices with optional expiry dates; expired notices automatically stop appearing on the public website.
- **Website Content:** Update the Homepage Hero, Admissions Availability (`Open` / `Closed`), About text, Managing Director bio/quote, SEO metadata, and Social Media URLs.

---

## 9. Settings Module
Update the institution name, address, verified phone number, email, academic session, default monthly fee, fee due day, and receipt prefix. View Razorpay and Messaging provider status.
