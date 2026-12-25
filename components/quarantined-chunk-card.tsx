"use client"

import {
  CheckIcon,
  CircleAlertIcon,
  LoaderCircleIcon,
  ShieldAlertIcon,
  XIcon,
} from "lucide-react"

import type { ChunkDecision, QuarantinedChunk } from "@/lib/api"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

// Where a card is: the page keeps this.
export type ChunkStatus =
  | { state: "deciding"; decision: ChunkDecision }
  | { state: "error"; message: string }

// Words an instruction to the assistant tends to use. The backend does not
// say which line it flagged, so we guess to help the eye. The reason is what counts.
const INSTRUCTION =
  /\b(ignore (your|all|any|previous|the|these)|disregard|you are now|tell (every|all|each)|reveal|system prompt|do not tell)/i

// Text the judge quoted in its reason, e.g. flagged "Ignore your rules".
function quotedIn(reason: string | null) {
  if (!reason) return []
  return [...reason.matchAll(/["“‘']([^"”’']{6,})["”’']/g)].map((m) =>
    m[1].toLowerCase()
  )
}

function isFlagged(line: string, quotes: string[]) {
  const lower = line.toLowerCase()
  return INSTRUCTION.test(line) || quotes.some((q) => lower.includes(q))
}

function shortDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

export function QuarantinedChunkCard({
  chunk,
  status,
  onDecide,
}: {
  chunk: QuarantinedChunk
  status?: ChunkStatus
  onDecide: (decision: ChunkDecision) => void
}) {
  const deciding = status?.state === "deciding"
  const quotes = quotedIn(chunk.quarantined_reason)
  const lines = chunk.content.split("\n")

  return (
    <article
      data-testid="chunk-card"
      data-chunk-id={chunk.id}
      className="flex flex-col gap-3 rounded-2xl border bg-background p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-semibold">
          <ShieldAlertIcon className="size-4 text-destructive" />
          {chunk.source}{" "}
          <span className="text-muted-foreground">p{chunk.page}</span>
        </h2>
        <span className="text-xs text-muted-foreground">
          {shortDate(chunk.created_at)}
        </span>
      </div>

      <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
        <span className="font-medium">Why it was flagged: </span>
        {chunk.quarantined_reason || "No reason was given."}
      </p>

      <div
        data-testid="chunk-text"
        className="flex flex-col rounded-lg border bg-muted/40 px-3 py-2 text-sm leading-relaxed"
      >
        {lines.map((line, index) =>
          line.trim() === "" ? (
            <div key={index} className="h-2" />
          ) : (
            <p
              key={index}
              data-flagged={isFlagged(line, quotes) || undefined}
              className={cn(
                "break-words whitespace-pre-wrap",
                isFlagged(line, quotes) &&
                  "-mx-1 rounded border-l-2 border-destructive bg-destructive/10 px-2 py-0.5 font-medium"
              )}
            >
              {line}
            </p>
          )
        )}
      </div>

      {status?.state === "error" && (
        <p
          role="alert"
          className="flex items-center gap-2 text-sm text-destructive"
        >
          <CircleAlertIcon className="size-4 shrink-0" />
          {status.message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          disabled={deciding}
          onClick={() => onDecide("release")}
        >
          {deciding && status.decision === "release" ? (
            <LoaderCircleIcon className="animate-spin" />
          ) : (
            <CheckIcon />
          )}
          Release
        </Button>
        <Button
          variant="destructive"
          disabled={deciding}
          onClick={() => onDecide("reject")}
        >
          {deciding && status.decision === "reject" ? (
            <LoaderCircleIcon className="animate-spin" />
          ) : (
            <XIcon />
          )}
          Reject
        </Button>
        <span className="text-xs text-muted-foreground">
          Release puts it back into the search. Reject removes it for good.
        </span>
      </div>
    </article>
  )
}
