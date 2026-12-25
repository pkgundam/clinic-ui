"use client"

import { useState } from "react"
import { ChevronRightIcon, SearchIcon } from "lucide-react"

import type { SearchRow, SearchStep } from "@/lib/api"
import { cn } from "@/lib/utils"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

// One table of results. Each list has its own score scale, so each table
// gets its own number of decimals. (JSON drops trailing zeros.)
function ResultTable({
  title,
  hint,
  rows,
  decimals,
  hoveredId,
  onHover,
}: {
  title: string
  hint: string
  rows: (SearchRow & { kept?: boolean })[]
  decimals: number
  hoveredId: number | null
  onHover: (id: number | null) => void
}) {
  return (
    <div className="flex flex-col gap-1">
      <p className="font-medium text-foreground">
        {title}{" "}
        <span className="font-normal text-muted-foreground">{hint}</span>
      </p>
      {rows.length === 0 ? (
        <p className="text-muted-foreground">No results.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[34rem] table-fixed text-left">
            <colgroup>
              <col className="w-12" />
              <col className="w-56" />
              <col className="w-16" />
              <col />
            </colgroup>
            <thead className="text-muted-foreground">
              <tr className="border-b">
                <th className="px-2 py-1 font-medium">Rank</th>
                <th className="px-2 py-1 font-medium">Source</th>
                <th className="px-2 py-1 font-medium">Score</th>
                <th className="px-2 py-1 font-medium">Text</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                // Hovering a row lights up the same chunk (same id) in every table.
                <tr
                  key={row.id}
                  data-chunk-id={row.id}
                  data-highlighted={hoveredId === row.id || undefined}
                  title={
                    row.kept === false
                      ? "Scored too low, not given to the assistant"
                      : undefined
                  }
                  onMouseEnter={() => onHover(row.id)}
                  onMouseLeave={() => onHover(null)}
                  className={cn(
                    "border-b align-top last:border-b-0",
                    hoveredId === row.id && "bg-accent",
                    row.kept === false && "text-muted-foreground opacity-50"
                  )}
                >
                  <td className="px-2 py-1 tabular-nums">{row.rank}</td>
                  <td className="px-2 py-1 whitespace-nowrap">
                    {row.source} p{row.page}
                  </td>
                  <td className="px-2 py-1 tabular-nums">
                    {row.score.toFixed(decimals)}
                  </td>
                  {/* The text can have line breaks, show it on one flowing line. */}
                  <td className="px-2 py-1 break-words">
                    {row.text.replace(/\s*\n\s*/g, " ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// One search: what was asked, then what each step of the search found.
function StepView({ step, label }: { step: SearchStep; label?: string }) {
  // Shared by the four tables so one chunk can be followed across them.
  const [hoveredId, setHoveredId] = useState<number | null>(null)
  const shared = { hoveredId, onHover: setHoveredId }

  return (
    <div className="flex flex-col gap-3" data-testid="search-step">
      <p>
        {label && <span className="font-medium">{label}: </span>}
        <span className="text-muted-foreground">Searched for </span>
        <span className="font-medium text-foreground">“{step.question}”</span>
      </p>

      <ResultTable
        title="Semantic"
        hint="top 5 by meaning"
        rows={step.semantic}
        decimals={2}
        {...shared}
      />

      <div className="flex flex-col gap-1.5">
        <p className="text-muted-foreground">
          Keywords used:{" "}
          <span className="font-mono text-foreground">{step.keywords}</span>
        </p>
        <ResultTable
          title="Keyword"
          hint="top 5 by keywords"
          rows={step.keyword}
          decimals={3}
          {...shared}
        />
      </div>

      <ResultTable
        title="RRF"
        hint="top 5 after merging the two lists"
        rows={step.rrf}
        decimals={4}
        {...shared}
      />
      <ResultTable
        title="Rerank"
        hint="top 3, greyed rows scored too low and weren't given to the assistant"
        rows={step.rerank}
        decimals={0}
        {...shared}
      />
    </div>
  )
}

// A collapsed panel under the reply. Scores in different tables are on
// different scales, so they can't be compared with each other.
export function SearchSteps({ steps }: { steps: SearchStep[] }) {
  return (
    <Collapsible className="px-2 text-xs" data-testid="search-steps">
      <CollapsibleTrigger className="group/search flex items-center gap-1 text-muted-foreground hover:text-foreground">
        <SearchIcon className="size-3" />
        How the search worked
        <ChevronRightIcon className="size-3 transition-transform group-data-[panel-open]/search:rotate-90" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="mt-2 flex max-w-full flex-col gap-5 rounded-lg border border-dashed p-3">
          {steps.map((step, index) => (
            <StepView
              key={index}
              step={step}
              label={steps.length > 1 ? `Search ${index + 1}` : undefined}
            />
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
