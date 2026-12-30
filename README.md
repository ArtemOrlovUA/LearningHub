# LearningHub

LearningHub turns a text, a PDF or just a topic into flashcards and a quiz. The interface is in Ukrainian and English.

## What it does

- Makes up to 15 flashcards or a quiz of up to 15 questions from pasted text, PDF files or a topic
- Reads PDF files in the browser: only their text is sent to the server
- Keeps flashcards and quizzes in the account, where they can be edited, renamed and deleted
- Writes an answer to a question of your own
- Counts monthly usage: 120 flashcards and 15 quizzes on the free plan, 500 and 50 on Pro

Payment for Pro is not connected yet.

## Stack

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, Supabase (Google sign-in and database), Google Gemini, PDF.js, Redux Toolkit, Jest.

## Run it

Node.js 20 or newer is required. Create `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
API_KEY=
```

`API_KEY` is the Gemini API key. Optional variables:

| Variable               | Purpose                                                                                                        |
| ---------------------- | -------------------------------------------------------------------------------------------------------------- |
| `MODEL_NAME`           | Gemini model. The default is in `app/lib/ai.ts`                                                                |
| `NEXT_PUBLIC_SITE_URL` | Public address, used for link previews and the sitemap. On Vercel the production domain is taken automatically |

Then:

```
npm install
npm run dev
```

In Supabase, turn on Google sign-in and add `<site address>/auth/callback` to the redirect URLs.

## Check it

```
npm run lint
npm test
npm run build
```

## Where things are

| Path           | Contents                                                |
| -------------- | ------------------------------------------------------- |
| `app/_landing` | Landing page                                            |
| `app/(app)`    | Create, flashcards, quizzes, profile, plans, features   |
| `app/quiz`     | Taking a quiz                                           |
| `app/api`      | Flashcard and quiz generation                           |
| `app/actions`  | Server actions                                          |
| `app/lib`      | Prompts, reading of Gemini answers, limits, errors, PDF |
| `app/scenes`   | Canvas scenes: dots, figures, the Earth, stacks         |
| `app/i18n`     | Texts in both languages                                 |
