// Publishing state per document — gates which cards/pages the public site shows.
// Stored as a single JSON value in the site_content table (one row per doc).
//
//   key:   publish.<path>           e.g. "publish.contos/conto-amara.md"
//   value: JSON {"state":"...","at":"...|null"}
//
// Backwards compat: legacy split-key format (publish.<path>.state +
// publish.<path>.at) is still readable. Writes always use the single-key
// format below.
//
// Default (no key set): "published" — keeps existing content visible without
// requiring a backfill.

export type PublishState = "published" | "draft" | "scheduled"

export interface PublishConfig {
  state: PublishState
  // ISO datetime — only meaningful when state === "scheduled".
  at?: string | null
}

/** Prefixo das chaves de publicação em site_content. */
const PUBLISH_PREFIX = "publish."
const PREFIX = PUBLISH_PREFIX
const LEGACY_STATE_SUFFIX = ".state"
const LEGACY_AT_SUFFIX = ".at"

export function publishKey(docPath: string): string {
  return PREFIX + docPath
}

function isValidPublishState(value: unknown): value is PublishState {
  return value === "published" || value === "draft" || value === "scheduled"
}

export function serializePublishConfig(cfg: PublishConfig): string {
  return JSON.stringify({ state: cfg.state, at: cfg.at ?? null })
}

function parsePublishValue(raw: string): PublishConfig | null {
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== "object") return null
    const state = parsed.state
    if (!isValidPublishState(state)) return null
    const at = typeof parsed.at === "string" && parsed.at ? parsed.at : null
    return { state, at }
  } catch {
    return null
  }
}

export function getPublishConfig(
  siteContent: Record<string, string>,
  docPath: string,
): PublishConfig {
  // New single-key format wins.
  const raw = siteContent[publishKey(docPath)]
  if (raw) {
    const parsed = parsePublishValue(raw)
    if (parsed) return parsed
  }
  // Legacy fallback.
  const stateRaw = siteContent[PREFIX + docPath + LEGACY_STATE_SUFFIX]
  const at = siteContent[PREFIX + docPath + LEGACY_AT_SUFFIX] || null
  const state = isValidPublishState(stateRaw) ? stateRaw : "published"
  return { state, at }
}

// Single source of truth for "is this doc visible to the public right now".
export function isPublic(cfg: PublishConfig, now: Date = new Date()): boolean {
  if (cfg.state === "published") return true
  if (cfg.state === "draft") return false
  if (cfg.state === "scheduled") {
    if (!cfg.at) return false
    const target = new Date(cfg.at)
    if (isNaN(target.getTime())) return false
    return now.getTime() >= target.getTime()
  }
  return true
}
