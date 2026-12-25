# EchoForm

EchoForm helps a company make sense of the feedback its customers send. Feedback comes in from many places, like support tickets, app store reviews, surveys, sales calls and community posts. Nobody has time to read all of it. EchoForm puts it all in one place. It tags each item, groups similar items into themes, and shows which themes are growing. It also answers questions in plain English, with the real feedback behind every answer.

Many companies can use the same app. Each company has its own workspace, and nobody can see another company's data.

This was built for the Zidio Development web internship.

## Try it

Live site: https://loop-rohitgahlawat3862-7516s-projects.vercel.app

Sign in with one of these accounts. They belong to a demo company called Northwind Software, which has 127 pieces of sample feedback.

| Email | Role | What it can do |
|---|---|---|
| admin@echoform.demo | Admin | Everything, including adding people and changing roles |
| analyst@echoform.demo | Analyst | Add feedback, change status, run the AI tools |
| viewer@echoform.demo | Viewer | Look around, but change nothing |

The password for all three is `Demo1234!`. You can also create your own workspace on the sign up page.

## Screenshots

![The dashboard](docs/screenshots/dashboard.png)

![The inbox](docs/screenshots/inbox.png)

![The trends page, with two themes flagged as spiking](docs/screenshots/trends.png)

![Ask EchoForm answering a question and listing the feedback it used](docs/screenshots/ask.png)

![A Voice-of-Customer report](docs/screenshots/report.png)

It works on a phone too.

<p>
  <img src="docs/screenshots/phone-trends.png" alt="The trends page on a phone" width="260">
  <img src="docs/screenshots/phone-inbox.png" alt="The inbox on a phone" width="260">
</p>

## What it does

Feedback gets in three ways. You can type one item, upload a CSV file, or press a button for a simulated channel (Helpdesk, App Store or NPS survey), which adds a batch of sample items. A CSV import reports how many rows went in and gives the line number and reason for each row that did not.

The inbox shows 25 items at a time. You can search, and filter by channel, sentiment, theme, status and date range. Each item has a status, New, Reviewed or Actioned, that you can change in place.

The dashboard has three charts: volume over time, sentiment, and top themes. Above them are three numbers: total items, the share of negative feedback, and how many items arrived this week. Everything follows the filters you pick.

Every new item is read by an AI model, which gives it a sentiment, a score from -1 to 1, a short feature area, and one or more themes. This happens in the background, usually within half a minute. The result is saved, so the model is never called when you open a page.

The trends page compares each theme over the last 14 days with the 14 days before, and flags the ones that jumped. Click a theme to read the items inside it.

Ask EchoForm answers questions like "What are users saying about onboarding?". The answer comes only from your own feedback, and it lists every item it used. If the feedback does not cover the question, it says so.

A report summarises a period: the top themes, how sentiment moved, a few real quotes, and suggested actions. Reports are saved, can be opened later, and print cleanly from the browser.

## How it works

The browser only talks to the app's own API. The API checks who you are, what your role allows and whether your input is valid, and only then touches the database or the AI model. The database password and the model key never leave the server.

Two rules hold the design together.

Every query is limited to the signed-in user's workspace. The workspace id comes from the signed session, never from the request, so changing an id in a URL cannot reach another company's rows. Asking for another company's item gives a 404, so it does not even confirm the item exists.

Roles are checked on the server. Hiding a button is not enough, because anyone can call the API directly. A signed-out request gets 401. A viewer trying to change something gets 403, and so does a viewer opening the add feedback page.

When feedback is added, the row is saved first and the request finishes. Then two separate steps run in the background. One classifies the item and the other stores a vector, which is a list of numbers that describes what the item means. If one step fails, the other still runs.

Ask EchoForm works in five steps. It turns the question into a vector, finds the 10 closest items in your workspace, and sends only those to the model. The model replies with the numbers of the items it used, from 1 to 10. The server turns those numbers back into real rows and throws away any number that is out of range. So the model cannot cite something it was never shown.

Reports work the other way round. Every figure is counted in SQL first. The model only writes the sentences around those figures, and any number in its text that is not in the statistics makes EchoForm try again.

## Design

The layout follows Chattermill, another customer feedback analysis product. Page titles are set in a serif. Panel titles are small capitals. An AI answer looks like a short report: your question in a bubble, a tinted "In short" summary, a bar showing how the cited feedback splits by sentiment with a net score, and a ranked table of the feedback behind it.

The colours are EchoForm's own. Pages sit on a warm cream background, content sits on white panels with thin borders, and type and main buttons are charcoal. Orange has one job. It marks what the AI model does: the buttons that send work to it, and the summary it writes.

The interface was checked against Vercel's web interface guidelines. Every field has a label and a sensible autocomplete hint. Keyboard focus is always visible, and there is a skip to content link. Motion is turned off for people who ask their system to reduce it. On a phone, the filters fold behind a button and the inbox shows each item as a card.

## Tech stack

| Part | What is used |
|---|---|
| Framework | Next.js 14 with the App Router, and TypeScript |
| Styling | Tailwind CSS |
| Database | PostgreSQL on Neon, with the `vector` and `pg_trgm` extensions |
| ORM | Prisma |
| Sign in | NextAuth with email and password, and bcrypt for hashing |
| Checking input | Zod, on every API route |
| Charts | Recharts |
| AI model | Gemini, through its OpenAI-compatible endpoint |
| Hosting | Vercel |

The brief names the Claude API. This project uses Gemini instead because Gemini has a free tier. Chat calls all go through one file, `lib/ai/provider.ts`, and the model is chosen by environment variables.

## Run it on your own machine

You need Node 18 or newer, a PostgreSQL database with the `vector` and `pg_trgm` extensions (a free Neon database works), and a Gemini API key from Google AI Studio.

```bash
git clone https://github.com/Rohit-Gahlawat/echoform.git
cd echoform
npm install

cp .env.example .env     # then fill in the values from the table below

npx prisma migrate deploy
npm run db:seed          # creates the demo workspace and its 127 items
npm run dev              # http://localhost:3000
```

The seed adds the feedback but leaves it untagged. To tag it, open the Trends page as the admin and press Classify pending items until none are left, or run the script, which does it all in one go. If your database has more than one workspace, add `--workspace` and the workspace id.

```bash
npx tsx scripts/backfill-classification.ts
```

To make Ask EchoForm work, open the Ask EchoForm page and press Build search index. On the free tier, tagging all 127 items takes two to three minutes, and building the index takes about a minute.

### Environment variables

| Variable | What it is |
|---|---|
| `DATABASE_URL` | The pooled connection string. The app uses this one. |
| `DIRECT_URL` | The direct connection string. Migrations use this one. |
| `NEXTAUTH_SECRET` | A long random string that signs sessions. Make one with `openssl rand -base64 32`. |
| `NEXTAUTH_URL` | The address of the app, such as `http://localhost:3000` |
| `AI_PROVIDER` | `openai-compatible`, which is what Gemini uses here. `anthropic` is also in the code for chat, but it is not tested. |
| `AI_BASE_URL` | `https://generativelanguage.googleapis.com/v1beta/openai` for Gemini |
| `AI_MODEL` | The chat model. This project uses `gemini-3.5-flash-lite`. |
| `AI_API_KEY` | Your Gemini key. It is used for chat and for embeddings. |
| `EMBEDDING_MODEL` | `gemini-embedding-001` |
| `EMBEDDING_DIMENSIONS` | `768`. This has to match the size of the vector column in the schema. |

Never commit `.env`. The file `.env.example` lists every name with no values.

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the app for development |
| `npm run build` | Applies migrations, then builds the app |
| `npm run typecheck` | Checks the types |
| `npm run lint` | Runs ESLint |
| `npm run db:seed` | Rebuilds the demo workspace. This removes any tags and embeddings, so run the steps above again afterwards. |
| `npm run db:refresh-dates` | Moves the demo dates forward, and keeps the tags and embeddings |
| `npm run db:studio` | Opens a page for browsing the database |

## Things to know

The free Gemini tier is slow and sometimes busy. The bigger models often answer with a 503 error, so this project uses a smaller one, and the code waits and retries when it gets a 429 or 503. Embeddings are limited to 100 requests a minute.

The seed gives each item a date counted back from the day it ran. So the demo data gets older every day, and after a few weeks the dashboard would say nothing arrived this week. Run `npm run db:refresh-dates` to move everything forward again.

The brief says to build only what is listed, so real integrations with tools like Zendesk, billing, native apps, live collaboration and email are not included.

Next.js 14 is what the brief asks for. `npm audit` reports problems in it that are only fixed in newer major versions. Most of them affect self-hosted servers, and this app runs on Vercel.

## Not done

There are no automated tests. The security rules above were checked by hand, by signing in as each role and by using a second workspace to try to reach the first one's data.

The vector column has no index. That is fine for a few hundred items, but a workspace with thousands would need one.

The model's one-line reason for each tag is checked but not saved, because the feedback table has no column for it.

## Project layout

```
app/
  (auth)/            sign in and sign up
  (app)/             every page behind the login
  api/               the API routes
components/          buttons, tables, charts and other pieces
lib/
  api.ts             response shapes and error handling
  auth.ts            sessions, workspace scoping and role checks
  ai/                the model call, classification and retries
  search/            embeddings and finding similar feedback
  pipeline/          what runs after feedback is added
prisma/
  schema.prisma      the tables
  seed.ts            the demo data
scripts/             classifying and moving the demo dates
docs/screenshots/    the images above
middleware.ts        sends signed-out visitors to the login page
```
