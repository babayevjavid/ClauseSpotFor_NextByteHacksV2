import { CLAUSE_RULES, SEVERITY_POINTS } from './rules'
import type { AnalysisResult, Category, ClauseRule, Match, Severity } from './types'

const SEVERITY_ORDER: Record<Severity, number> = { high: 3, medium: 2, low: 1 }

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function runRule(text: string, rule: ClauseRule): Match[] {
  const pattern = new RegExp(rule.pattern.source, rule.pattern.flags)
  const found: Match[] = []
  for (const m of text.matchAll(pattern)) {
    if (m.index === undefined || !m[0]) continue
    found.push({
      ruleId: rule.id,
      start: m.index,
      end: m.index + m[0].length,
      matchedText: m[0],
      severity: rule.severity,
      category: rule.category,
      title: rule.title,
      explanation: rule.explanation,
      tip: rule.tip,
    })
  }
  return found
}

function mergeForHighlight(matches: Match[]): Match[] {
  const sorted = [...matches].sort((a, b) => a.start - b.start || b.end - a.end)
  const merged: Match[] = []

  for (const m of sorted) {
    const last = merged[merged.length - 1]
    if (last && m.start < last.end) {
      last.end = Math.max(last.end, m.end)
      if (SEVERITY_ORDER[m.severity] > SEVERITY_ORDER[last.severity]) {
        last.severity = m.severity
        last.title = m.title
        last.ruleId = m.ruleId
      }
      continue
    }
    merged.push({ ...m })
  }
  return merged
}

function buildHighlightedHtml(text: string, spans: Match[]): string {
  if (spans.length === 0) return escapeHtml(text)

  let html = ''
  let cursor = 0

  for (const span of spans) {
    if (span.start > cursor) {
      html += escapeHtml(text.slice(cursor, span.start))
    }
    const cls = `mark-${span.severity}`
    const inner = escapeHtml(text.slice(span.start, span.end))
    html += `<mark class="${cls}" data-start="${span.start}" data-end="${span.end}">${inner}</mark>`
    cursor = span.end
  }

  if (cursor < text.length) {
    html += escapeHtml(text.slice(cursor))
  }

  return html
}

function riskLabel(score: number): string {
  if (score >= 24) return 'Very high'
  if (score >= 14) return 'High'
  if (score >= 7) return 'Moderate'
  if (score >= 3) return 'Low'
  return 'Minimal'
}

export function analyzeText(text: string): AnalysisResult {
  const trimmed = text.trim()
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : []
  const wordCount = words.length
  const readTimeMinutes = Math.max(1, Math.ceil(wordCount / 200))

  const allMatches = CLAUSE_RULES.flatMap((rule) => runRule(trimmed, rule)).sort(
    (a, b) => a.start - b.start || a.end - b.end,
  )

  const highlightSpans = mergeForHighlight(allMatches)
  const riskScore = allMatches.reduce((sum, m) => sum + SEVERITY_POINTS[m.severity], 0)

  const byCategory = {
    privacy: 0,
    money: 0,
    legal: 0,
    changes: 0,
    rights: 0,
  } satisfies Record<Category, number>

  const bySeverity = { high: 0, medium: 0, low: 0 } satisfies Record<Severity, number>

  const seenRule = new Set<string>()
  for (const m of allMatches) {
    bySeverity[m.severity]++
    const key = `${m.ruleId}-${m.start}`
    if (!seenRule.has(key)) {
      byCategory[m.category]++
      seenRule.add(key)
    }
  }

  return {
    matches: allMatches,
    riskScore,
    riskLabel: riskLabel(riskScore),
    readTimeMinutes,
    wordCount,
    byCategory,
    bySeverity,
    highlightedHtml: buildHighlightedHtml(trimmed, highlightSpans),
  }
}
