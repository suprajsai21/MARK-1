# MARK-1

A browser extension for coding practice. You give it a practice question, and it uses your own Gemini API key to explain an approach, write a solution and state its time and space complexity.

The extension comes with a web portal and an API for accounts, a one-time payment and access control.

**Status:** a working codebase, not a launched product. You can try the [practice page](https://mark-1-web.pages.dev/practice), but the live portal has no API behind it, so accounts and payments don't work there. The extension isn't in any store. See [What doesn't work yet](#what-doesnt-work-yet).

## Use it for practice only

MARK-1 is for practice problems you're free to get help with. **Don't use it for exams, quizzes, graded coursework or hiring tests**, or anywhere the rules don't allow AI help.

What the code does about this:

- Reading a question from a page and inserting an answer only work on local addresses (`localhost` and `127.0.0.1`). The extension has no permission to read or change any real website ([`manifest.ts`](apps/extension/manifest.ts)).
- No real learning platform is connected. The CodeTantra adapter is an empty placeholder and isn't registered.
- Nothing is generated until you confirm the question, and nothing is inserted until you tick a box to say you've reviewed the answer.
- It has no feature to submit work.

What the code can't do: you can paste any question into the side panel and copy the answer out. MARK-1 can't tell whether that question came from an exam. Using it honestly is up to you.

## How it works

```mermaid
flowchart LR
  U[You] --> P[Side panel]
  P -- question and your key --> G[Gemini API]
  G -- approach, code, complexity --> P
  P -- sign-in and access check --> A[MARK-1 API]
  W[Web portal] --> A
  A --> D[(PostgreSQL)]
  R[Razorpay] -- signed webhook --> A
```

| Part | What it does | Built with |
|---|---|---|
| [`apps/extension`](apps/extension) | Side panel, Gemini calls, question and answer review | WXT, Manifest V3, React |
| [`apps/web`](apps/web) | Sign-up, checkout, price admin, practice page, Gmail accounts | React, Vite |
| [`apps/api`](apps/api) | Accounts, OAuth, payments, access checks | Fastify |
| [`packages/db`](packages/db) | Schema, migrations and data access | Prisma, PostgreSQL |
| [`packages/contracts`](packages/contracts) | Types and checks shared by the apps | TypeScript |

The portal also has an early, separate feature called MARK-1 MAIL, which connects Gmail accounts with read-only access.

## The practice page

The portal has three practice problems. Your JavaScript runs against four tests for each one, and a failed test shows the input, the expected answer and yours.

The code runs in a sandboxed frame with no network access and no access to the portal's data. It's stopped after 3 seconds, so an endless loop can't freeze the page ([`run-code.ts`](apps/web/src/features/practice/run-code.ts)).

## Security and privacy

- Your Gemini key is kept in the browser's extension storage and sent only to Google, in a request header. It never goes to the MARK-1 API. The storage isn't encrypted by the extension.
- Your question goes to Google's Gemini API when you confirm it.
- Passwords are hashed with Argon2id.
- The extension signs in with OAuth and PKCE.
- Access is granted from a signed Razorpay webhook, not from the browser saying a payment succeeded.
- Page text is marked as untrusted in the prompt, to make it harder for a page to give the model instructions.

## What doesn't work yet

- **Real websites.** Capture and insert work only on the local practice page. For anything else, you paste the question in.
- **Languages.** The practice page runs JavaScript only.
- **Live services.** Production email, Razorpay and the extension's store listing aren't set up. The [launch checklist](docs/deployment/launch-checklist.md) tracks these.

## Run it

You need Node 24.7 or newer, with Corepack.

```sh
corepack pnpm install
corepack pnpm typecheck   # also builds the shared packages
corepack pnpm test
corepack pnpm build
```

**See the web portal:**

```sh
corepack pnpm --filter @mark-1/web exec vite
```

Open http://localhost:5173. The practice page is at `/practice`. Accounts and payments also need the API.

**Load the extension:** open `chrome://extensions`, turn on Developer mode, choose **Load unpacked** and pick `apps/extension/.output/chrome-mv3`. The study tools stay locked until you sign in to an account with access, so you need a running API and database.

The API needs PostgreSQL, an SMTP server and the settings in [`docs/deployment/configuration.md`](docs/deployment/configuration.md).

## Tests

392 automated tests passed on 27 December 2026, on Node 24:

| Package | Tests |
|---|---|
| API | 142 |
| Extension | 114 |
| Database | 58 |
| Web | 54 |
| Contracts | 24 |

[CI](.github/workflows/ci.yml) runs linting, type checks, tests and a build on every push and pull request.
