# Athena-style EMR

An electronic medical record (EMR) application modeled after **athenaHealth’s athenaOne**, with core clinical charting, scheduling, and practice management workflows.

## Features (Athena-like)

- **Dashboard** – Today’s schedule, patient count, clinical inbox summary  
- **Patients** – Patient list, search, and chart access  
- **Patient chart** – Demographics, problems (ICD), medications, allergies, encounter history with links to full encounter notes  
- **Scheduling** – Book appointments (patient, provider, location, date/time), check in, cancel, or **Start visit** to open an encounter from an appointment  
- **Encounter documentation** – From chart or schedule: chief complaint, vitals (BP, HR, temp, weight, height), full SOAP note (subjective, objective, assessment, plan), complete encounter  
- **Patient self-scheduling** – Public **Book an appointment** page (`/book`): patient enters MRN + DOB, picks provider and location, chooses date and time slot, confirms. Appointments appear on the schedule.  
- **Prescriptions** – Add medications per encounter; choose a **pharmacy** from the pharmacy database. Mark **controlled substance** (Schedule II–V); **multifactor authentication (MFA)** is required to send controlled substances: provider requests a 6-digit code (demo shows the code in the modal; in production send via email/SMS), then enters it to verify and send.  
- **AI Scribe** – On every encounter, the **AI Scribe** panel lets you paste or type a note; **Parse with AI** extracts chief complaint, vitals, SOAP, diagnoses, medications, and procedures. **Apply to all sections** writes into Vital signs, Documentation, Diagnosis, Current medications, and Procedures. Uses a built-in parser by default; set **OPENAI_API_KEY** to use GPT for extraction.  
- **Orders & referrals** – Add lab, imaging, or referral orders; choose a **destination** (location/provider) from the database (referral practices, imaging centers, labs). **Send order** records the order as sent to that destination.  
- **Billing** – Charge capture: CPT (e.g. 99213, 99214), diagnosis codes (ICD-10), modifier, units, amount; status ready/submitted  
- **Telehealth** – Start a video visit from any encounter. Generate a **HIPAA-minded** link: unguessable, time-limited (24h). Send the link to the patient’s phone (copy or native **SMS** link). Patient verifies DOB and joins; provider and patient meet in an encrypted video room (Jitsi).  
- **Clinical inbox (per staff)** – **View inbox for:** dropdown by provider. Each provider sees their own **messages from patients**, **lab/imaging results**, tasks, and referrals. Patients send messages from the **Patient portal** (identify with MRN + DOB, pick provider, send). Incoming results can be added to a provider’s inbox (e.g. when lab/imaging results are received).  
- **Patient portal** – **Book an appointment** (links to `/book`) and **Message your provider** (identify with MRN + DOB, choose provider, send). Messages appear in that provider’s inbox.  
- **Settings** – Practice/organization info  

## Tech stack

- **Next.js 14** (App Router), **TypeScript**, **Tailwind CSS**  
- **Prisma** + **PostgreSQL** (works on Vercel with Neon or Vercel Postgres)  
- **date-fns**, **lucide-react**  

## Setup (local)

1. Copy `.env.example` to `.env` and set `DATABASE_URL` to a Postgres connection string (e.g. from [Neon](https://neon.tech) free tier).
2. Install and run:

```bash
cd athena-emr
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. **Create a Postgres database**  
   - [Neon](https://neon.tech): create a project, copy the connection string.  
   - Or use **Vercel Postgres** from your Vercel project’s Storage tab.

2. **Deploy the app**  
   - Push this repo to GitHub (or connect your existing repo in Vercel).  
   - In [Vercel](https://vercel.com): **Add New Project** → import the repo.  
   - Set **Root Directory** to `athena-emr` if the repo root is above it.  
   - In **Environment Variables**, add:  
     - `DATABASE_URL` = your Postgres URL (e.g. from Neon).  
   - Deploy. The build runs `prisma generate`, `prisma db push`, and `next build`, so the schema is created on first deploy.

3. **Load sample data (one time)**  
   - After the first deploy, open:  
     **`https://your-app.vercel.app/api/seed`**  
   - That creates one org, provider, patient, appointments, pharmacies, and inbox items so you can try the app.

4. **Optional**  
   - Add `OPENAI_API_KEY` in Vercel if you want the AI Scribe to use GPT.

## Database

- Schema: `prisma/schema.prisma`  
- Seed: `prisma/seed.ts` (or hit `/api/seed` once after deploy)  
- Commands:  
  - `npm run db:generate` – regenerate Prisma client  
  - `npm run db:push` – push schema to DB (no migrations)  
  - `npm run db:seed` – run seed locally  

## Workflow

1. **Schedule** – Book an appointment (or use **Schedule** on a patient chart to open the book form with that patient).  
2. **See patient** – On the schedule, click **Start visit** (or from the chart click **New encounter**). Choose patient/provider, chief complaint, then **Start encounter**.  
3. **Document** – On the encounter page: enter vitals and SOAP note, then **Save note**. Add **Prescriptions**, **Orders** (lab/imaging/referral), and **Billing** (CPT + diagnosis codes). **Complete encounter** when done.  
4. **Billing** – Each charge is tied to the encounter with CPT and ICD-10; extend later with claim submission and revenue cycle.  
5. **Telehealth** – On an encounter, use **Telehealth visit** → **Start telehealth & get patient link**. Copy the patient link or click **Send to patient’s phone** (opens SMS with link; patient phone must be in chart). Patient opens link → verifies DOB → joins video. Provider clicks **Join as provider** to enter the same room.

### Telehealth and HIPAA

- **Links**: Patient and provider links use long, random tokens; links expire in 24 hours.  
- **Sending to phone**: Use **Send to patient’s phone** so the link opens in the patient’s SMS app with the URL pre-filled (send from your device). For automated SMS (e.g. Twilio), add a server action that sends the link when env vars are set.  
- **Video**: The app embeds Jitsi Meet (`meet.jit.si` by default). For a **BAA** and HIPAA-compliant video vendor, set `NEXT_PUBLIC_JITSI_DOMAIN` to an 8x8 Jitsi instance or use another compliant provider (Twilio Video, Daily.co, etc.) and swap the embed in `app/telehealth/room/[roomId]/TelehealthRoom.tsx`.

## Extending (to get closer to Athena)

- **Auth** – Add NextAuth or similar for providers/staff and patient portal  
- **E-prescribing** – Send prescriptions electronically via a certified eRx vendor (Surescripts, etc.)  
- **Patient portal** – Login, view records, messages, schedule appointments  
- **Claims** – Submit charges to payers (EDI 837), eligibility, remittance  
- **FHIR/HL7** – Interoperability and external EHR integrations  
- **AI** – Chart summarization, ambient documentation (conceptual only without a real AI backend)  

## Disclaimer

This is a **demo/educational** EMR. It is **not** certified for clinical use, HIPAA compliance, or billing. Use only in non-production environments.
