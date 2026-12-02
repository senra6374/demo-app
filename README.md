# ClarityLab Diagnostics — Patient Mobile Application (MVP)

A modern, patient-facing React Native (Expo) mobile application for **ClarityLab Diagnostics**, a diagnostic centre operating its **own in-house pathology laboratory**.

> **MVP Scope Notice:** All patient profiles, diagnostic tests, pricing, payment records, laboratory timelines, and laboratory reports in this build are **fictional demonstration records** persisted locally via `AsyncStorage`. The staff/admin portal (Next.js) and centralized backend (NestJS + PostgreSQL + Prisma) are planned for Phase 2.

---

## Key Capabilities Implemented

1. **Splash & 3-Slide Onboarding:** Healthcare brand introduction and first-run persistence.
2. **Authentication & Patient Registration:** 10-digit mobile number login, Demo OTP (`123456`) verification, full new-patient registration (Zod-validated), quick Demo Patient picker (20 seeded fictional patients), and logout.
3. **Home Dashboard:** Personalized greeting, MRN display, search shortcut, quick booking card, upcoming appointment spotlight, 7 category shortcuts, popular tests, recent report card, unread notifications badge, and centre contact details.
4. **Diagnostic Test Catalogue & Test Details:** 7 pathology categories (`Hematology`, `Biochemistry`, `Diabetes`, `Thyroid`, `Lipid Profile`, `Clinical Pathology`, `Immunology`), 20 fictional tests, live search, category chips, sort sheet, fasting & sample requirements, preparation instructions, and patient-friendly parameter reference information (without automated diagnoses).
5. **Test Cart & Dynamic Pricing:** Add/remove tests, automatic **10% Health Bundle Discount** (`3+` tests or subtotal `>= ₹2,000`), and configurable home collection fee waiver (`>= ₹1,000`).
6. **Appointment Booking:** 7-day date selector, Morning/Afternoon/Evening slot availability, duplicate booking & slot capacity validation, Centre Visit vs. Home Sample Collection, and editable patient demographics for caregiver bookings.
7. **Checkout & Simulated Payment:** Supports **UPI**, **Card**, and **Cash at Centre** with explicit simulated-payment notices (`No real money is collected`) and confirmation modal.
8. **My Appointments & 7-Stage Own-Lab Tracking:** `Upcoming`, `Completed`, and `Cancelled` tabs; eligible cancellation before sample collection; and a 7-stage laboratory timeline (`Appointment Confirmed` → `Sample Collection Pending` → `Sample Collected` → `Sample Received in Laboratory` → `Test Processing` → `Report Verification` → `Report Ready`), plus an isolated **Demo Lab Simulator** to walk clients through live transitions.
9. **My Reports & PDF Export:** Strict pre-verification gating (reports are locked until `PUBLISHED` & `isVerified`), parameter result table with `Normal` / `High` / `Low` flags based strictly on configured reference ranges, non-diagnostic disclaimer, and PDF generation/sharing via `expo-print` + `expo-sharing`.
10. **Patient Profile & Preferences:** Edit profile, persisted notification preferences, centre FAQs/support, and one-tap Demo Data Reset.

---

## Tech Stack

- **React Native + Expo (SDK 58)** & **TypeScript** (`strict: true`)
- **Expo Router** (file-based navigation)
- **NativeWind v4 + Tailwind CSS**
- **Lucide React Native** icons
- **TanStack Query** (`@tanstack/react-query`)
- **React Hook Form + Zod** (`@hookform/resolvers`)
- **AsyncStorage** (`@react-native-async-storage/async-storage`)
- **Expo Print & Expo Sharing** for PDF laboratory reports
- **Jest + jest-expo** for automated service & integration testing

---

## Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start Expo dev server (scan QR code with Expo Go on iOS/Android)
npx expo start

# Or launch directly on Web / iOS Simulator / Android Emulator
npm run web
npm run ios
npm run android
```

### Verification Commands

```bash
# TypeScript static typecheck
npm run typecheck

# Unit & 17-step patient journey integration tests
npm test
```

---

## Client Demo Guide

- **Demo OTP:** `123456` for any 10-digit mobile number.
- **Recommended Pre-Seeded Account:** `9876543210` (**Aarav Sharma**) — pre-populated with completed/verified PDF reports, an in-lab processing appointment, an upcoming home-collection booking, and a cancelled booking. Or tap **"Switch / Pick Demo Patient"** on the Login screen.
- **Live Lab Walkthrough:** Open any upcoming appointment → scroll to **Demo Lab Simulator (Staff Portal Preview)** → tap **Advance Next Stage** or **Jump to Report Ready** to trigger real-time report verification and PDF publication.

---

## Future Backend Integration (Phase 2)

The application separates UI (`app/`, `src/components/`), state hooks (`src/hooks/`), business rules (`src/services/`), and persistence (`src/repositories/`):

- **Contracts:** `src/repositories/contracts/*` define backend-agnostic interfaces (`IAuthRepository`, `IPatientRepository`, `ICatalogueRepository`, `IAppointmentRepository`, `IPaymentRepository`, `IReportRepository`, `INotificationRepository`).
- **Prepared REST Layer:** `src/repositories/http/apiClient.ts` and `src/repositories/http/endpoints.ts` map cleanly to the future **NestJS + PostgreSQL + Prisma** API.
- **Switching from Mock to Live API:** Implement `Http*Repository` classes conforming to the existing contracts and flip `appConfig.USE_MOCK_API = false` in `src/config/appConfig.ts` (and set `DEMO_FEATURES_ENABLED = false`). No screen components or validation schemas need rewriting.
