# clinic-ui

A chat screen and a front-desk screen for the [clinic-assistant](https://github.com/pkgundam/clinic-assistant) API. Built with Next.js, React, shadcn/ui and Tailwind.

This repo only holds the screens. The agent, the database and the guardrails live in clinic-assistant.

## What it has

- **Login** page: signs in against the API and keeps the token in the browser.
- **Chat** page: a patient chats with the assistant. It shows replies as markdown, shows tool calls, and has a sidebar with past chats and a "new chat" button. Suggested first questions: book an appointment, next appointment, is my insurance accepted, which doctors.
- **Waiting for the front desk**: when the agent pauses for approval, the patient sees that the request was sent and the page polls (every 2 seconds) until the front desk answers.
- **Admin** page: the front desk sees the waiting requests and approves, edits or rejects them.

## How it connects

It calls these clinic-assistant endpoints: `POST /login`, `POST /chat`, `GET/POST /chats`, `POST /chats/{thread_id}/open`, `GET /chats/{thread_id}/messages`, `GET /admin/approvals`, `POST /admin/approvals/{id}/decide`. The API address comes from `NEXT_PUBLIC_API_URL`. The clinic-assistant API allows requests from `http://localhost:3000` and `http://localhost:3500`.

## Run it

1. Start the clinic-assistant API first (see its README). Default address: `http://localhost:8000`.
2. In this repo:

```bash
npm install
cp .env.example .env.local     # NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev
```

3. Open http://localhost:3000.

Other scripts: `npm run build`, `npm run start`, `npm run lint`.

## Branches

`main` is the finished version. Branches show how it grew:

| Branch | What it adds |
|---|---|
| `01-clinic-ui-setup` | Login and chat pages |
| `02-new-chat` | New chat, intent and reason shown, user role, styled failed tools |
| `03-human-in-the-loop` | Waits for the front-desk reply; admin approvals (merged into `main`) |

## Stack

Next.js 16, React 19, TypeScript, Tailwind 4, shadcn/ui, Base UI, Streamdown (markdown), Shiki (code highlight).

