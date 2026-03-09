# Athena-style EMR – All Code & Information (Single Reference)

This file contains structure and key information for the EMR. **Important:** The app cannot run from a single flat folder. Next.js requires an `app/` folder and Prisma requires a `prisma/` folder. To run or deploy, you must use the full project with subfolders. This document is for reference and for re-creating or uploading the project.

---

## 1. Root files (no subfolders – place these in the repo root)

### package.json
```json
{
  "name": "athena-emr",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "dev:lan": "next dev --hostname 0.0.0.0",
    "build": "npx prisma generate && npx prisma db push --accept-data-loss && next build",
    "start": "next start",
    "lint": "next lint",
    "db:generate": "prisma generate",
    "db:push": "prisma db push",
    "db:seed": "tsx prisma/seed.ts"
  },
  "dependencies": {
    "@prisma/client": "^5.22.0",
    "next": "14.2.18",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "date-fns": "^4.1.0",
    "lucide-react": "^0.460.0"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "eslint": "^8",
    "eslint-config-next": "14.2.18",
    "postcss": "^8",
    "prisma": "^5.22.0",
    "tailwindcss": "^3.4.1",
    "tsx": "^4.19.2",
    "typescript": "^5"
  }
}
```

### next.config.ts
```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;
```

### tsconfig.json
```json
{
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### tailwind.config.ts
```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: { extend: {} },
  plugins: [],
};
export default config;
```

### postcss.config.mjs
```js
/** @type {import('postcss-load-config').Config} */
const config = { plugins: { tailwindcss: {} } };
export default config;
```

### next-env.d.ts
```ts
/// <reference types="next" />
/// <reference types="next/image-types/global" />
```

### .env.example
```
DATABASE_URL="postgresql://user:password@host/database?sslmode=require"
OPENAI_API_KEY="sk-..."
```

---

## 2. Required subfolders (the app will not build without these)

You must have these **folders** with files inside:

- **app/** – All Next.js pages and layout (e.g. `app/page.tsx`, `app/layout.tsx`, `app/patients/page.tsx`, `app/schedule/page.tsx`, `app/api/seed/route.ts`, etc.)
- **prisma/** – `schema.prisma`, `seed.ts`
- **components/** – React components (e.g. `Sidebar.tsx`, `BookAppointmentForm.tsx`, etc.)
- **lib/** – `db.ts`, `seed.ts`, `actions.ts`, `ai-scribe.ts`, etc.

GitHub and Vercel need these folders. When uploading to GitHub, drag the **app**, **prisma**, **components**, and **lib** folders (with their contents) into the repo.

---

## 3. Prisma schema (must be at prisma/schema.prisma)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Organization { id String @id @default(cuid()); name String; npi String?; address String?; phone String?; locations Location[]; providers Provider[]; }
model Location { id String @id @default(cuid()); organizationId String; organization Organization @relation(fields: [organizationId], references: [id]); name String; address String?; phone String?; appointments Appointment[]; }
model Provider { id String @id @default(cuid()); organizationId String; organization Organization @relation(fields: [organizationId], references: [id]); firstName String; lastName String; credentials String?; specialty String?; npi String?; encounters Encounter[]; appointments Appointment[]; inboxItems InboxItem[]; }
model Patient { id String @id @default(cuid()); mrn String @unique; firstName String; lastName String; dateOfBirth DateTime; gender String?; phone String?; email String?; address String?; city String?; state String?; zip String?; problems Problem[]; medications Medication[]; allergies Allergy[]; encounters Encounter[]; appointments Appointment[]; inboxItems InboxItem[]; prescriptions Prescription[]; orders Order[]; }
model Problem { id String @id @default(cuid()); patientId String; patient Patient @relation(fields: [patientId], references: [id]); code String; description String; status String?; encounterId String?; }
model Medication { id String @id @default(cuid()); patientId String; patient Patient @relation(fields: [patientId], references: [id]); name String; dose String?; route String?; frequency String?; status String?; }
model Allergy { id String @id @default(cuid()); patientId String; patient Patient @relation(fields: [patientId], references: [id]); allergen String; reaction String?; severity String?; }
model Encounter { id String @id @default(cuid()); patientId String; patient Patient @relation(fields: [patientId], references: [id]); providerId String; provider Provider @relation(fields: [providerId], references: [id]); encounterDate DateTime; type String?; chiefComplaint String?; status String?; subjective String?; objective String?; assessment String?; plan String?; vitals Json?; ros Json?; physicalExam Json?; diagnoses EncounterDiagnosis[]; prescriptions Prescription[]; orders Order[]; procedures EncounterProcedure[]; billingItems BillingItem[]; }
model EncounterDiagnosis { id String @id @default(cuid()); encounterId String; encounter Encounter @relation(fields: [encounterId], references: [id]); code String; description String; }
model Prescription { id String @id @default(cuid()); encounterId String; encounter Encounter @relation(fields: [encounterId], references: [id]); pharmacyId String?; pharmacy Pharmacy? @relation(fields: [pharmacyId], references: [id]); prescriptionStatus String?; sentAt DateTime?; controlledSchedule String?; name String; dose String?; instructions String?; }
model Pharmacy { id String @id @default(cuid()); name String; npi String?; address String?; city String?; state String?; zip String?; phone String?; prescriptions Prescription[]; }
model Order { id String @id @default(cuid()); encounterId String; encounter Encounter @relation(fields: [encounterId], references: [id]); destinationId String?; destination OrderDestination? @relation(fields: [destinationId], references: [id]); type String; description String; clinicalInfo String?; status String?; sentAt DateTime?; }
model OrderDestination { id String @id @default(cuid()); type String; name String; npi String?; address String?; city String?; state String?; zip String?; phone String?; orders Order[]; }
model EncounterProcedure { id String @id @default(cuid()); encounterId String; encounter Encounter @relation(fields: [encounterId], references: [id]); code String; description String?; }
model BillingItem { id String @id @default(cuid()); encounterId String; encounter Encounter @relation(fields: [encounterId], references: [id]); cpt String; description String?; diagnosisCodes String?; modifier String?; units Int?; amount Float?; status String?; }
model InboxItem { id String @id @default(cuid()); assigneeId String; assignee Provider @relation(fields: [assigneeId], references: [id]); type String; title String; body String?; priority String?; patientId String?; fromPatientId String?; createdAt DateTime @default(now()); }
model Appointment { id String @id @default(cuid()); patientId String; patient Patient @relation(fields: [patientId], references: [id]); providerId String; provider Provider @relation(fields: [providerId], references: [id]); locationId String; location Location @relation(fields: [locationId], references: [id]); start DateTime; end DateTime; type String?; reason String?; status String?; encounterId String?; }
model TelehealthSession { id String @id @default(cuid()); encounterId String; roomId String; patientToken String; providerToken String; patientLink String; providerLink String; expiresAt DateTime; }
model MfaVerification { id String @id @default(cuid()); code String; expiresAt DateTime; verified Boolean @default(false); }
```

(Full schema has more fields; this is the minimal structure. Your real `prisma/schema.prisma` in the project is longer.)

---

## 4. Deploy checklist

1. **GitHub:** Repo must contain at root: `package.json`, `next.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.mjs`, `next-env.d.ts`, and folders: **app**, **prisma**, **components**, **lib**.
2. **Vercel:** Root Directory = empty (or `.`). Environment variable: `DATABASE_URL` = Neon Postgres URL.
3. After deploy: open `https://your-app.vercel.app/api/seed` once to load sample data.

---

## 5. Why you need subfolders

- **Next.js** looks for `app/page.tsx`, `app/layout.tsx`, and routes under `app/`. It does not run from a single flat folder.
- **Prisma** looks for `prisma/schema.prisma`. The build runs `npx prisma generate` and `npx prisma db push`, which require that path.
- **Imports** in the code use `@/app/...`, `@/components/...`, `@/lib/...`; those paths assume the normal folder structure.

So "all code in one folder with no subfolders" would mean the app cannot run or build. Use this file as a reference; keep the real project in the structure with **app**, **prisma**, **components**, and **lib** for running and deploying.
