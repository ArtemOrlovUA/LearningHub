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

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, Firebase (Google sign-in and Firestore), Google Gemini, PDF.js, Redux Toolkit, Jest.

## Run it

Node.js 24 is required. Create `.env.local`:

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
FIREBASE_SERVICE_ACCOUNT=''
API_KEY=
```

The first two are `apiKey` and `authDomain` from the web app settings in Firebase. `FIREBASE_SERVICE_ACCOUNT` is the whole JSON file of the service account key, pasted between the single quotes. It gives full access to the project, so never commit it. On Vercel paste the file without quotes.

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

## Firebase project

1. Authentication: turn on Google in Sign-in method, and add the address of the site to the authorized domains in Settings. To run the site locally with a real project, add `localhost` too
2. Firestore: create a database in production mode. The browser never reads it, so `firestore.rules` refuses everyone, and the server is not limited by the rules
3. Service accounts: generate a private key for `FIREBASE_SERVICE_ACCOUNT`

Data is stored like this:

| Document                   | Fields                                                        |
| -------------------------- | ------------------------------------------------------------- |
| `users/{uid}`              | `plan`, `month`, `cards`, `quizzes`: usage of the given month |
| `users/{uid}/cards/{id}`   | `question`, `answer`, `context`, `created_at`                 |
| `users/{uid}/quizzes/{id}` | `name`, `questions`, `created_at`                             |

To give someone Pro, set `plan` to `pro` in their `users/{uid}` document. The counters start from zero every month (UTC).

## Without a project

The Firebase emulators replace the project on your computer (Java is required):

```
npx firebase-tools emulators:start --only auth,firestore --project demo-learninghub
```

Use this `.env.local` with them:

```
NEXT_PUBLIC_FIREBASE_API_KEY=demo
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=localhost
NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR=http://127.0.0.1:9099
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
FIRESTORE_EMULATOR_HOST=127.0.0.1:8085
API_KEY=
```

## Before updating packages

`firebase-admin` stays on version 13. Version 14 loads ES modules with `require()`, which Vercel turns off, so every page would answer with an error 500 there, while everything works on a computer. To repeat the conditions of Vercel locally, run the built site with `NODE_OPTIONS=--no-experimental-require-module`.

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
