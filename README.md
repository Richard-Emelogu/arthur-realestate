# Arthur Real Estate Ltd — Website v2.0

Professional real estate website with Firebase backend, admin panel, hero slideshow, and video support.

---

## Tech Stack
- **Vite** + **TypeScript**
- **Firebase** — Firestore + Storage + Auth
- **Tailwind CSS v4**
- **Playfair Display** + **Inter** fonts

---

## Project Structure

```
arthur-realestate/
├── index.html          Home (hero slideshow + featured listings from Firebase)
├── listings.html       All properties (live, filterable)
├── about.html          Company story, team, values
├── contact.html        Enquiry form + WhatsApp + Maps
├── admin.html          Password-protected property manager
├── public/
│   └── logo.jpg        Company logo
├── package.json
├── vite.config.ts
├── tsconfig.json
└── src/
    ├── firebase.ts         Firebase config — FILL THIS IN FIRST
    ├── types.ts            Property TypeScript types
    ├── propertyService.ts  All Firebase operations
    ├── main.ts             Home page
    ├── listings.ts         Listings page
    ├── about.ts            About page
    ├── contact.ts          Contact page
    ├── admin.ts            Admin panel
    ├── styles.css          Main styles
    └── admin.css           Admin styles
```

---

## Quick Start

```bash
npm install
npm run dev
```

Open: http://localhost:5173

The site works immediately. Connect Firebase below to enable the admin panel and live data.

---

## Firebase Setup

### 1. Create Project
1. Go to https://console.firebase.google.com
2. Click Add project, name it arthur-realestate, hit Continue
3. Create project

### 2. Enable Firestore
Build > Firestore Database > Create database > Start in test mode > Done

### 3. Enable Storage
Build > Storage > Get started > Start in test mode > Done

### 4. Enable Auth + Create Admin User
1. Build > Authentication > Get started > Enable Email/Password
2. Go to Users tab > Add user
3. Enter: admin@arthurrealestate.ng and a strong password

### 5. Get Your Config
Project Settings (gear icon) > General > Your apps > Web icon (</>)
Register app, then copy the firebaseConfig object shown.

### 6. Paste Config into src/firebase.ts
Replace the REPLACE_WITH_YOUR_... placeholders with your actual values.

### 7. Security Rules (for going live)

Firestore Rules:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /properties/{docId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

Storage Rules:
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

---

## Admin Panel

URL: /admin.html

Sign in with your Firebase Auth email and password.

Features:
- Add / Edit / Delete properties
- Upload property images (first = cover photo)
- Upload property video (MP4, max 200MB) — adds Play Video button
- Toggle Hero Slideshow — image shows on homepage background
- Toggle Featured — property shows in homepage featured section
- Search properties by name or location

---

## Build for Production

```bash
npm run build
```

Upload the dist/ folder to Netlify, Vercel, or any static host.
