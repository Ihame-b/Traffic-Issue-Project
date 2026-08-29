# Traffic-Issue-Project

Confidential web system (**Marconza Traffic Command**) for **traffic police operations**: incident reporting, identity verification, fines and payments, encrypted messaging, and a command dashboard.

Mapped from the Marconza Communities Organization RFP (web + mobile-ready architecture) onto a traffic-issue workflow.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo accounts

Password for all seeded users: `Marconza1!`

OTP code (demo): `482910`

| Role | Email |
| --- | --- |
| Citizen | citizen@marconza.org |
| Officer | officer@marconza.org |
| Admin | admin@marconza.org |
| Ihame Trust LTD | ihame@marconza.org |

## What is included

- Citizen registration with OTP, profile, and document queue
- Incident dockets (accidents, reckless driving, parking, hazards, DUI)
- Officer fine issue and citizen payment (EcoCash / OneMoney / bank / card demo)
- Encrypted-style messaging between verified users
- Admin user management, verification desk, analytics, audit log, settings
- Role-based access (citizen, officer, Ihame Trust LTD, administrator)

Data is stored in `data/store.json` (created on first run). Payments are simulated.

## Stack

Next.js 16, React 19, Tailwind CSS 4. Designed so a later React Native / Flutter client can share the same records and APIs.
