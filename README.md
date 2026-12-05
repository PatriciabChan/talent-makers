# Talent Makers — Independent Artist Collective (Singapore)

A Next.js (App Router, TypeScript, Tailwind CSS) web application backed by server-side **Firebase Admin / Firestore**.

## Features & Data Model
- **`talents`**: `id`, `slug`, `name`, `role` (`singer | photographer | videographer`), `bio`, `genres[]`, `languages[]`, `skills[]`, `portfolioLinks[]`, `rateFrom` (SGD), `unavailableDates[]` (`YYYY-MM-DD`), `ownerEmail`, `photoUrl`
- **`packages`**: `id`, `category` (`wedding | singing | photography | videography | editing`), `name`, `description`, `priceSGD`, `includes[]`, `rolesRequired` (`{ singer, photographer, videographer }`)
- **`clients`**, **`enquiries`**, **`bookings`**: Typed collections initialized empty ready for bookings workflow
- **Sample Seed (`scripts/seed.ts`)**: Seeds **43 sample profiles** (35 multilingual singers across English, Mandarin, Malay, and Tamil; 5 photographers; 3 videographers) and **10 sample packages** across all 5 categories (including 3 wedding bundles).

## Setup & Commands

1. **Configure `.env.local`** (read strictly from `.env.local`, gitignored):
   ```powershell
   Copy-Item .env.local.example .env.local
   ```
   Fill in `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` from your Firebase Service Account JSON (or `FIRESTORE_EMULATOR_HOST` if using the local emulator).

2. **Install dependencies**:
   ```powershell
   npm install
   ```

3. **Run the Firestore seed script**:
   ```powershell
   npm run seed
   ```

4. **Start the development server**:
   ```powershell
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).
