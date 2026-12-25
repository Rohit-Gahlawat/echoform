"use client";

import { useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { EmptyState, ErrorState, Spinner } from "@/components/ui/states";
import { sendJson } from "@/components/inbox/client";
import type { AskAnswer } from "@/app/api/ask/_answer";
import type { BackfillResult, EmbeddingCoverage } from "@/lib/search/embed";
import type { RetrievedFeedback } from "@/lib/search/retrieve";

/**
 * The Ask EchoForm console.
 *
 * Everything shown under an answer comes from the API's own `citations` and
 * `considered` arrays, which are database rows. Nothing in this file renders
 * text the model produced as though it were feedback, so a reader can always
 * click through from a claim to the words a customer actually wrote.
 */

const MAX_QUESTION = 500;

/** Rows embedded per request while building the index, so no one call runs long. */
const INDEX_CHUNK = 32;

/** Stops a provider that never reports progress from looping forever. */
const MAX_INDEX_CALLS = 40;

const SUGGESTIONS = [
  "What are users saying about onboarding?",
  "Why are customers unhappy with billing?",
  "What do people think of the mobile experience?",
  "Which integrations do customers keep asking for?",
];

type Turn = {
  id: number;
  question: string;
  state: "pending" | "done" | "failed";
  answer: AskAnswer | null;
  error: string | null;
};

const DATE = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** A small orange spark marks anything the model wrote. */
function Spark() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
      <path d="M8 1C8.5 5 11 7.5 15 8C11 8.5 8.5 11 8 15C7.5 11 5 8.5 1 8C5 7.5 7.5 5 8 1Z" fill="#d14500" />
    </svg>
  );
}

const SPLIT = [
  { key: "POS", label: "Positive", bar: "bg-emerald-300", dot: "bg-emerald-400" },
  { key: "NEU", label: "Neutral", bar: "bg-stone-300", dot: "bg-stone-400" },
  { key: "NEG", label: "Negative", bar: "bg-rose-300", dot: "bg-rose-400" },
] as const;

/** How the cited feedback splits by sentiment, with a net score from -100 to +100. */
function SentimentSplit({ items }: { items: RetrievedFeedback[] }) {
  const tagged = items.filter((item) => item.sentiment !== null);
  if (tagged.length === 0) return null;

  const count = (key: (typeof SPLIT)[number]["key"]) => tagged.filter((item) => item.sentiment === key).length;
  const share = (n: number) => Math.round((n / tagged.length) * 100);
  const net = share(count("POS")) - share(count("NEG"));
  const summary = SPLIT.map((s) => `${s.label} ${share(count(s.key))}%`).join(", ");

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-[13px]">
        <span className="font-medium text-ink">Sentiment of the cited feedback</span>
        <span className="text-ink-muted">
          Net sentiment <span className="font-semibold tabular-nums text-ink">{net > 0 ? `+${net}` : net}</span>
        </span>
      </div>
      <div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={summary}>
        {SPLIT.map((s) => {
          const n = count(s.key);
          return n ? <span key={s.key} className={s.bar} style={{ width: `${(n / tagged.length) * 100}%` }} /> : null;
        })}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
        {SPLIT.map((s) => (
          <li key={s.key} className="flex items-center gap-1.5">
            <span aria-hidden="true" className={cn("h-2 w-2 rounded-full", s.dot)} />
            {s.label} <span className="font-semibold tabular-nums text-ink">{share(count(s.key))}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Feedback rows in a small ranked table: rank, the words, where it came from, and how close it was. */
function FeedbackTable({ items, ranked }: { items: RetrievedFeedback[]; ranked: boolean }) {
  return (
    <div className="overflow-hidden rounded-xl border border-hairline">
      <div className="grid grid-cols-[40px_minmax(0,1fr)_auto] gap-3 border-b border-hairline bg-canvas/70 px-4 py-2 text-[12px] font-medium text-ink-muted">
        <span>#</span>
        <span>Feedback</span>
        <span className="text-right">Match</span>
      </div>
      <ol>
        {items.map((item, index) => (
          <li
            key={item.id}
            data-feedback-id={item.id}
            className="grid grid-cols-[40px_minmax(0,1fr)_auto] gap-3 border-b border-hairline-soft px-4 py-3 last:border-b-0"
          >
            <span className="mt-0.5 grid h-6 w-[34px] place-items-center rounded-md border border-hairline text-xs font-medium tabular-nums text-ink-muted">
              {ranked ? `#${index + 1}` : "·"}
            </span>
            <div className="min-w-0">
              <p className="text-sm leading-relaxed text-ink">{item.content}</p>
              <p className="mt-1 text-xs text-ink-subtle">
                {[DATE.format(new Date(item.createdAt)), item.channel, item.customerLabel].filter(Boolean).join(" · ")}
              </p>
            </div>
            <span className="text-right text-sm tabular-nums text-ink-muted" title="How close this item is in meaning to the question">
              {(item.similarity * 100).toFixed(0)}%
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function AnswerBlock({ answer }: { answer: AskAnswer }) {
  const [showAll, setShowAll] = useState(false);
  const citedIds = new Set(answer.citations.map((item) => item.id));
  const others = answer.considered.filter((item) => !citedIds.has(item.id));

  return (
    <div className="space-y-5">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-muted">
        <Spark />
        <span>All feedback in this workspace</span>
        <span aria-hidden="true">·</span>
        <span>{answer.considered.length} closest items read</span>
        <span aria-hidden="true">·</span>
        <span>{answer.citations.length} cited</span>
        {answer.needsIndex ? <Badge tone="info">Index not built</Badge> : null}
      </p>

      <div className={cn("rounded-xl border px-4 py-3.5", answer.answered ? "border-ai/20 bg-ai-soft" : "border-hairline bg-canvas")}>
        <p className={cn("text-[12px] font-semibold uppercase tracking-[0.06em]", answer.answered ? "text-ai-ink" : "text-ink-muted")}>
          {answer.answered ? "In short" : "Not in the data"}
        </p>
        <p className="mt-1.5 whitespace-pre-line text-[15px] leading-relaxed text-ink">{answer.answer}</p>
      </div>

      {answer.note ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{answer.note}</p>
      ) : null}

      <SentimentSplit items={answer.citations} />

      {answer.citations.length > 0 ? (
        <div>
          <h4 className="mb-2 text-[13px] font-medium text-ink">
            Feedback behind this answer <span className="font-normal text-ink-muted">(by match)</span>
          </h4>
          <FeedbackTable items={answer.citations} ranked />
        </div>
      ) : null}

      {others.length > 0 ? (
        <div>
          <button
            type="button"
            onClick={() => setShowAll((value) => !value)}
            className="text-sm font-medium text-ink underline decoration-hairline-strong underline-offset-4 hover:decoration-ink"
            aria-expanded={showAll}
          >
            {showAll ? "Hide" : "Show"} the {others.length === 1 ? "other item" : `other ${others.length} items`} that{" "}
            {others.length === 1 ? "was" : "were"} read but not cited
          </button>
          {showAll ? (
            <div className="mt-2">
              <FeedbackTable items={others} ranked={false} />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function AskConsole({
  coverage: initialCoverage,
  canBuildIndex,
}: {
  coverage: EmbeddingCoverage;
  canBuildIndex: boolean;
}) {
  const [coverage, setCoverage] = useState(initialCoverage);
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [indexing, setIndexing] = useState(false);
  const [indexError, setIndexError] = useState<string | null>(null);
  const [indexNote, setIndexNote] = useState<string | null>(null);
  const nextId = useRef(1);

  const indexed = coverage.total > 0 && coverage.missing === 0;

  async function ask(text: string) {
    const trimmed = text.trim();
    if (trimmed.length < 3 || busy) return;

    const id = nextId.current;
    nextId.current += 1;

    setBusy(true);
    setQuestion("");
    setTurns((current) => [
      { id, question: trimmed, state: "pending", answer: null, error: null },
      ...current,
    ]);

    const result = await sendJson<AskAnswer>("/api/ask", "POST", { question: trimmed });

    setTurns((current) =>
      current.map((turn) =>
        turn.id === id
          ? result.ok
            ? { ...turn, state: "done", answer: result.data }
            : { ...turn, state: "failed", error: result.message }
          : turn,
      ),
    );
    if (result.ok) setCoverage(result.data.coverage);
    setBusy(false);
  }

  /**
   * The back-fill runs in chunks so no single request sits open for minutes,
   * and the count on screen moves between chunks rather than after them all.
   */
  async function buildIndex() {
    setIndexing(true);
    setIndexError(null);
    setIndexNote(null);

    for (let call = 0; call < MAX_INDEX_CALLS; call += 1) {
      const result = await sendJson<BackfillResult>("/api/ask/index", "POST", {
        limit: INDEX_CHUNK,
      });

      if (!result.ok) {
        setIndexError(result.message);
        break;
      }

      setCoverage({
        total: result.data.total,
        embedded: result.data.embedded,
        missing: result.data.missing,
      });

      if (result.data.remaining === 0) {
        setIndexNote("The search index is up to date.");
        break;
      }
    }

    setIndexing(false);
  }

  return (
    <div className="space-y-6">
      {coverage.missing > 0 ? (
        <Card>
          <CardHeader
            title="Search index"
            description={`${coverage.embedded} of ${coverage.total} items are indexed for search. Anything not indexed cannot be found or cited.`}
            action={
              canBuildIndex ? (
                <Button variant="ai" onClick={buildIndex} disabled={indexing || busy}>
                  {indexing ? <Spinner /> : null}
                  {indexing ? "Indexing…" : "Build search index"}
                </Button>
              ) : null
            }
          />
          {indexing || indexError || indexNote || !canBuildIndex ? (
            <CardBody>
              {indexing ? (
                <p className="text-sm text-ink-muted">
                  Indexing {coverage.missing} remaining items. This provider rate limits
                  heavily, so a full pass can pause for up to a minute.
                </p>
              ) : null}
              {indexError ? <p className="text-sm text-red-600">{indexError}</p> : null}
              {indexNote ? <p className="text-sm text-emerald-700">{indexNote}</p> : null}
              {!canBuildIndex ? (
                <p className="text-sm text-ink-muted">
                  Ask an admin or analyst to build the index. Viewers can ask questions but
                  cannot write to it.
                </p>
              ) : null}
            </CardBody>
          ) : null}
        </Card>
      ) : null}

      <Card>
        <CardHeader
          title="Ask a question"
          description="Answers are written only from feedback in this workspace, and every answer lists the items it used."
        />
        <CardBody>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void ask(question);
            }}
            className="space-y-3"
            noValidate
          >
            <label htmlFor="ask-question" className="sr-only">
              Your question
            </label>
            <Textarea
              id="ask-question"
              name="question"
              autoComplete="off"
              rows={3}
              value={question}
              maxLength={MAX_QUESTION}
              disabled={busy}
              placeholder="What are users saying about onboarding?"
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                // Enter sends, Shift and Enter makes a new line.
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void ask(question);
                }
              }}
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-ink-subtle">
                {indexed
                  ? `Searching ${coverage.embedded} indexed items.`
                  : `Searching ${coverage.embedded} of ${coverage.total} items.`}
              </p>
              <Button type="submit" variant="ai" disabled={busy || question.trim().length < 3}>
                {busy ? <Spinner /> : null}
                {busy ? "Searching feedback…" : "Ask"}
              </Button>
            </div>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                disabled={busy}
                onClick={() => void ask(suggestion)}
                className="rounded-full border border-hairline-strong px-3 py-2 text-xs lg:py-1.5 text-ink-muted transition-colors hover:bg-canvas disabled:cursor-not-allowed disabled:text-ink-faint"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </CardBody>
      </Card>

      <div aria-live="polite" className="space-y-4">
        {turns.length === 0 ? (
          <Card>
            <EmptyState
              title="No questions yet"
              description={
                coverage.total === 0
                  ? "There is no feedback in this workspace to search. Import some from the inbox first."
                  : "Ask anything about this workspace's feedback. Every answer comes back with the items behind it."
              }
            />
          </Card>
        ) : null}

        {turns.map((turn) => (
          <Card key={turn.id}>
            <CardBody className="space-y-5">
              <div className="flex justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-br-md bg-surface-2 px-4 py-2.5 text-[15px] text-ink">
                  {turn.question}
                </p>
              </div>
              {turn.state === "pending" ? (
                <div className="flex items-center gap-2 text-sm text-ink-muted">
                  <Spinner />
                  Reading the closest feedback…
                </div>
              ) : null}
              {turn.state === "failed" ? (
                <ErrorState
                  title="That question could not be answered"
                  description={turn.error ?? undefined}
                  action={<Button onClick={() => void ask(turn.question)}>Try again</Button>}
                />
              ) : null}
              {turn.state === "done" && turn.answer ? <AnswerBlock answer={turn.answer} /> : null}
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
}
