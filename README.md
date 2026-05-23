# Pursuvo

AI-powered job application workflow assistant for developers. Turn unstructured job posts into reviewed, personalized Gmail outreach in under 30 seconds.

## MVP workflow

1. **Upload resumes** — frontend, backend, mobile, fullstack PDFs
2. **Job input** — paste text or upload a screenshot
3. **AI extract** — role, company, email, stack, experience level
4. **Resume match** — best PDF selected by stack alignment
5. **Email draft** — short, human-like outreach (tone + length controls)
6. **Review & send** — Gmail API with PDF attachment
7. **Track** — applied, pending, replied, interview, rejected

## Stack

- **Frontend:** Next.js 16, Tailwind CSS 4, custom shadcn-style UI
- **Backend:** Next.js API routes
- **Database:** MongoDB Atlas
- **AI:** Groq (text) + Gemini (vision OCR)
- **Email:** Gmail OAuth + Send API
- **Deploy:** Vercel

## Getting started

```bash
npm install
cp .env.example .env.local
# Fill in environment variables
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

| Variable               | Required        | Purpose                          |
| ---------------------- | --------------- | -------------------------------- |
| `MONGODB_URI`          | Recommended     | Persist resumes & applications   |
| `GROQ_API_KEY`         | Recommended     | Job extraction, matching, emails |
| `GEMINI_API_KEY`       | For screenshots | Vision OCR on job images         |
| `GOOGLE_CLIENT_ID`     | For Gmail       | OAuth sign-in                    |
| `GOOGLE_CLIENT_SECRET` | For Gmail       | OAuth sign-in                    |
| `NEXTAUTH_SECRET`      | Yes             | Session encryption               |
| `NEXTAUTH_URL`         | Yes             | e.g. `http://localhost:3000`     |

Without MongoDB, the app runs in **demo mode** with mock resumes and tracker data.

## Project structure

```
src/
  app/              # Pages & API routes
  components/
    layout/         # AppHeader, AppFooter, WorkflowSteps
    marketing/      # Landing sections
    ui/             # Button, Card, Input, Dialog, …
  lib/              # AI, auth, database
  models/           # Mongoose schemas
```

## Deploy (Vercel)

1. Push to GitHub
2. Import repo on Vercel
3. Add all env vars from `.env.example`
4. Set Google OAuth redirect: `https://your-domain.com/api/auth/callback/google`

## Out of MVP scope

- LinkedIn / browser automation
- AI agents & auto-apply bots
- Vector DB / ATS resume rewriting
- Job discovery engine

## License

Private — Pursuvo © 2026
