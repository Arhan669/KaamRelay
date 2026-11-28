# Awaaz He Pehchan — Never Travel for Nothing 🎙️🏥

> Built with passion as my first AI project for the Scaler / Wispr Flow Voice AI Hackathon.

## The Story Behind the Project
In many rural and semi-urban communities across India, people often travel hours by bus or on foot just to see a doctor at a primary health centre — only to arrive and find out the clinic is shut, the doctor is on leave, or the medicine is out of stock. 

**Awaaz He Pehchan** ("Our Voice is Our Identity") is built to solve this exact problem using **Voice AI**. Instead of forcing people to navigate complicated English portals, type forms, or tap through app stores, anyone can simply press a button, speak in their mother tongue, and find out if a doctor is available before starting their journey.

---

## What It Does
- 🗣️ **Listener-First Voice Interface:** Understands spoken Hindi, Marathi, Tamil, English, and all 22 official Indian languages. It automatically detects the language spoken in the very first sentence.
- 📍 **Area & PIN Code Lookup:** Checks local clinic availability and hours by spoken name or postal PIN.
- 🩺 **Emergency & WHO Guidance:** Directs urgent cases to emergency services (**108** for ambulance / **112** for emergency) and provides verified health information grounded in official WHO public health summaries.
- 📅 **Voice-Confirmed Bookings:** Lets patients propose an appointment slot by voice and locks it in only after an explicit verbal "Yes" confirmation.
- 🏥 **Hospital Staff Updates:** Allows clinic healthcare workers to update doctor availability by voice, which immediately updates patient screens and alerts affected bookings.

---

## Tech Stack
- **Framework:** React 19 + TanStack Start
- **Styling:** Tailwind CSS & Radix UI / Shadcn
- **Voice AI:** Live real-time audio relay with model-driven multilingual speech
- **Database & Auth:** Lovable Cloud (PostgreSQL, secure row-level policies)
- **Deployment & Containers:** Docker & Cloudflare Edge

---

## Running Locally with Docker (Judges / Reviewers)

The app is containerized to start with **one single command** without requiring any secret API keys or private environment files:

```bash
docker compose up --build
