"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { InboxIcon, ShieldAlertIcon } from "lucide-react"

import {
  ApiError,
  decideQuarantinedChunk,
  listQuarantinedChunks,
  UnauthorizedError,
  type ChunkDecision,
  type QuarantinedChunk,
} from "@/lib/api"
import { clearSession, getToken, getUser, useUser } from "@/lib/session"
import { AdminHeader } from "@/components/admin-header"
import {
  QuarantinedChunkCard,
  type ChunkStatus,
} from "@/components/quarantined-chunk-card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export default function QuarantinePage() {
  const router = useRouter()
  const user = useUser()
  const [chunks, setChunks] = useState<QuarantinedChunk[]>([])
  const [status, setStatus] = useState<Record<number, ChunkStatus>>({})
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState(false)

  function logout() {
    clearSession()
    router.replace("/login")
  }

  // Only the front desk may be here. Then load the list.
  useEffect(() => {
    const token = getToken()
    if (!token) return router.replace("/login")
    if (getUser()?.role !== "admin") return router.replace("/chat")

    let stopped = false
    async function load() {
      try {
        const list = await listQuarantinedChunks(token!)
        if (stopped) return
        setChunks(list)
        setLoaded(true)
      } catch (error) {
        if (error instanceof UnauthorizedError) {
          clearSession()
          return router.replace("/login")
        }
        if (error instanceof ApiError && error.status === 403) {
          return router.replace("/chat")
        }
        if (!stopped) setLoadError(true)
      }
    }
    load()
    return () => {
      stopped = true
    }
  }, [router])

  function setChunkStatus(id: number, next: ChunkStatus | undefined) {
    setStatus((current) => {
      const copy = { ...current }
      if (next) copy[id] = next
      else delete copy[id]
      return copy
    })
  }

  function removeChunk(id: number) {
    setChunks((current) => current.filter((chunk) => chunk.id !== id))
    setChunkStatus(id, undefined)
  }

  async function decide(chunk: QuarantinedChunk, decision: ChunkDecision) {
    const token = getToken()
    if (!token) return logout()

    setChunkStatus(chunk.id, { state: "deciding", decision })
    try {
      await decideQuarantinedChunk(token, chunk.id, decision)
      removeChunk(chunk.id) // the row leaves the list
    } catch (error) {
      if (error instanceof UnauthorizedError) return logout()
      // 404: it is already gone (someone else decided it). Show why, then drop it.
      if (error instanceof ApiError && error.status === 404) {
        setChunkStatus(chunk.id, { state: "error", message: error.detail })
        setTimeout(() => removeChunk(chunk.id), 3000)
        return
      }
      setChunkStatus(chunk.id, {
        state: "error",
        message:
          error instanceof ApiError
            ? error.detail
            : "We couldn't reach the clinic. Please try again.",
      })
    }
  }

  if (!user) return null

  return (
    <div className="flex h-dvh min-h-0 flex-col">
      <AdminHeader
        user={user}
        onLogout={logout}
        icon={<ShieldAlertIcon className="size-4" />}
        title={
          <>
            Front desk <span className="text-muted-foreground">·</span>{" "}
            Quarantined chunks
          </>
        }
        badge={
          chunks.length > 0 && (
            <span
              data-testid="chunks-count"
              className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground"
            >
              {chunks.length} to check
            </span>
          )
        }
      />

      <main className="min-h-0 flex-1 overflow-y-auto bg-muted/40">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6 sm:px-6">
          <p className="text-sm text-muted-foreground">
            When a document is added, a judge reads every chunk. A chunk that
            looks like an instruction to the assistant is kept out of the search
            until you check it.
          </p>

          {loadError && (
            <p
              role="alert"
              className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              We couldn&apos;t load the chunks. Please refresh the page.
            </p>
          )}

          <section
            data-testid="chunks-list"
            aria-busy={!loaded && !loadError}
            className="flex flex-col gap-4"
          >
            {chunks.map((chunk) => (
              <QuarantinedChunkCard
                key={chunk.id}
                chunk={chunk}
                status={status[chunk.id]}
                onDecide={(decision) => decide(chunk, decision)}
              />
            ))}

            {loaded && chunks.length === 0 && (
              <Empty
                data-testid="chunks-empty"
                className="rounded-2xl border bg-background py-16"
              >
                <EmptyHeader>
                  <EmptyMedia variant="icon" className="bg-accent text-primary">
                    <InboxIcon />
                  </EmptyMedia>
                  <EmptyTitle>Nothing to check.</EmptyTitle>
                  <EmptyDescription>
                    Flagged chunks show up here after a document is added.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
