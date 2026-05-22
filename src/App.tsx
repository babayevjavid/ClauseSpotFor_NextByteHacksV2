import { useCallback, useMemo, useRef, useState } from 'react'
import { analyzeText } from './lib/analyze'
import { CATEGORY_LABELS } from './lib/rules'
import { SAMPLE_DOCS, SAMPLE_TEXTS } from './lib/samples'
import type { AnalysisResult, Category, Match, Severity } from './lib/types'

type View = 'input' | 'results'

const SEVERITY_STYLES: Record<Severity, string> = {
  high: 'bg-[rgba(240,113,120,0.15)] text-[#f07178] border-[#f07178]/40',
  medium: 'bg-[rgba(232,196,104,0.12)] text-[#e8c468] border-[#e8c468]/40',
  low: 'bg-[rgba(125,207,255,0.12)] text-[#7dcfff] border-[#7dcfff]/40',
}

const RISK_COLORS: Record<string, string> = {
  'Very high': 'text-[#f07178]',
  High: 'text-[#f07178]',
  Moderate: 'text-[#e8c468]',
  Low: 'text-[#7dcfff]',
  Minimal: 'text-[#73daca]',
}

function uniqueFindings(matches: Match[]): Match[] {
  const seen = new Set<string>()
  return matches.filter((m) => {
    const key = `${m.ruleId}-${m.start}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export default function App() {
  const [view, setView] = useState<View>('input')
  const [text, setText] = useState('')
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [activeFinding, setActiveFinding] = useState<string | null>(null)
  const [filter, setFilter] = useState<Severity | 'all'>('all')
  const docRef = useRef<HTMLDivElement>(null)

  const findings = useMemo(
    () => (result ? uniqueFindings(result.matches) : []),
    [result],
  )

  const filteredFindings = useMemo(
    () => (filter === 'all' ? findings : findings.filter((f) => f.severity === filter)),
    [findings, filter],
  )

  const handleAnalyze = useCallback(() => {
    if (!text.trim()) return
    const analysis = analyzeText(text)
    setResult(analysis)
    setActiveFinding(null)
    setFilter('all')
    setView('results')
  }, [text])

  const loadSample = useCallback((id: string) => {
    const sample = SAMPLE_TEXTS[id]
    if (sample) setText(sample)
  }, [])

  const scrollToFinding = useCallback((finding: Match) => {
    const key = `${finding.ruleId}-${finding.start}`
    setActiveFinding(key)
    const root = docRef.current
    if (!root) return
    const marks = root.querySelectorAll<HTMLElement>('mark[data-start]')
    for (const mark of marks) {
      const start = Number(mark.dataset.start)
      const end = Number(mark.dataset.end)
      if (finding.start >= start && finding.start < end) {
        mark.scrollIntoView({ behavior: 'smooth', block: 'center' })
        mark.classList.add('highlight-active')
        setTimeout(() => mark.classList.remove('highlight-active'), 2000)
        break
      }
    }
  }, [])

  const reset = () => {
    setView('input')
    setActiveFinding(null)
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[#2e3648]/80 bg-[#0a0d12]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-2 text-left transition opacity-90 hover:opacity-100"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#d4a054]/15 text-lg">
              📜
            </span>
            <div>
              <span className="font-[family-name:var(--font-display)] text-xl text-[#e8ecf4]">
                ClauseSpot
              </span>
              <p className="text-xs text-[#8b95a8] hidden sm:block">
                Understand before you sign
              </p>
            </div>
          </button>
          <div className="flex items-center gap-2 text-xs text-[#8b95a8]">
            <span className="hidden sm:inline rounded-full border border-[#2e3648] px-3 py-1">
              100% local · No AI · No upload
            </span>
            {view === 'results' && (
              <button
                type="button"
                onClick={reset}
                className="rounded-lg border border-[#2e3648] bg-[#1a2030] px-3 py-1.5 text-[#e8ecf4] transition hover:border-[#d4a054]/50"
              >
                New scan
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {view === 'input' ? (
          <InputView
            text={text}
            onTextChange={setText}
            onAnalyze={handleAnalyze}
            onLoadSample={loadSample}
          />
        ) : (
          result && (
            <ResultsView
              result={result}
              findings={filteredFindings}
              allFindings={findings}
              filter={filter}
              onFilterChange={setFilter}
              activeFinding={activeFinding}
              onSelectFinding={scrollToFinding}
              docRef={docRef}
            />
          )
        )}
      </main>

      <footer className="border-t border-[#2e3648]/60 mt-auto">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 text-center text-xs text-[#5c6678]">
          <p>
            ClauseSpot highlights common risky patterns — not legal advice. When in doubt,
            consult a professional.
          </p>
          <p className="mt-1">Built for Next Byte Hacks V2 · Your text never leaves this browser</p>
        </div>
      </footer>
    </div>
  )
}

function InputView({
  text,
  onTextChange,
  onAnalyze,
  onLoadSample,
}: {
  text: string
  onTextChange: (v: string) => void
  onAnalyze: () => void
  onLoadSample: (id: string) => void
}) {
  return (
    <div className="animate-fade-up">
      <section className="mb-10 text-center max-w-2xl mx-auto">
        <p className="text-sm font-medium uppercase tracking-widest text-[#d4a054] mb-3">
          Paste any Terms · Privacy Policy · Contract
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl text-[#e8ecf4] leading-tight mb-4">
          Spot risky clauses before you sign
        </h1>
        <p className="text-[#8b95a8] text-lg leading-relaxed">
          Unlike curated rating sites, ClauseSpot scans{' '}
          <strong className="text-[#e8ecf4] font-medium">your exact text</strong> — gym
          contracts, app Terms, internship offers — instantly in your browser.
        </p>
      </section>

      <div className="rounded-2xl border border-[#2e3648] bg-[#12161e]/80 shadow-xl shadow-black/20 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2e3648] px-4 py-3 sm:px-5">
          <span className="text-sm text-[#8b95a8]">Paste or type below</span>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_DOCS.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => onLoadSample(doc.id)}
                className="rounded-full border border-[#2e3648] bg-[#1a2030] px-3 py-1 text-xs text-[#e8ecf4] transition hover:border-[#d4a054]/60 hover:bg-[#222a3c]"
                title={doc.description}
              >
                {doc.label}
              </button>
            ))}
          </div>
        </div>
        <textarea
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder="Paste Terms of Service, Privacy Policy, gym contract, subscription agreement..."
          className="min-h-[280px] w-full resize-y bg-transparent px-4 py-4 text-[#e8ecf4] text-sm leading-relaxed outline-none sm:min-h-[320px] sm:px-5 sm:text-base"
          spellCheck={false}
        />
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-[#2e3648] px-4 py-4 sm:px-5">
          <span className="text-xs text-[#5c6678]">
            {text.trim() ? `${text.trim().split(/\s+/).length} words` : 'No data sent to any server'}
          </span>
          <button
            type="button"
            onClick={onAnalyze}
            disabled={!text.trim()}
            className="rounded-xl bg-[#d4a054] px-8 py-3 font-semibold text-[#0a0d12] transition hover:bg-[#e0b060] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Analyze document
          </button>
        </div>
      </div>

      <section className="mt-12 grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: '🔒',
            title: 'Private by design',
            desc: 'Scan runs locally. Nothing is uploaded or stored on a server.',
          },
          {
            icon: '⚡',
            title: 'Instant flags',
            desc: '25+ patterns for arbitration, auto-renew, data sales, and more.',
          },
          {
            icon: '📋',
            title: 'Any document',
            desc: 'Works on text you paste — not limited to a big-name app database.',
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-[#2e3648]/80 bg-[#12161e]/50 p-5"
          >
            <span className="text-2xl">{item.icon}</span>
            <h3 className="mt-2 font-semibold text-[#e8ecf4]">{item.title}</h3>
            <p className="mt-1 text-sm text-[#8b95a8]">{item.desc}</p>
          </div>
        ))}
      </section>
    </div>
  )
}

function ResultsView({
  result,
  findings,
  allFindings,
  filter,
  onFilterChange,
  activeFinding,
  onSelectFinding,
  docRef,
}: {
  result: AnalysisResult
  findings: Match[]
  allFindings: Match[]
  filter: Severity | 'all'
  onFilterChange: (f: Severity | 'all') => void
  activeFinding: string | null
  onSelectFinding: (f: Match) => void
  docRef: React.RefObject<HTMLDivElement | null>
}) {
  const categories = (Object.keys(CATEGORY_LABELS) as Category[]).filter(
    (c) => result.byCategory[c] > 0,
  )

  return (
    <div className="animate-fade-up space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Risk level"
          value={result.riskLabel}
          valueClass={RISK_COLORS[result.riskLabel] ?? 'text-[#e8ecf4]'}
          sub={`Score ${result.riskScore}`}
        />
        <StatCard label="Flags found" value={String(allFindings.length)} sub="unique clauses" />
        <StatCard
          label="Est. read time"
          value={`${result.readTimeMinutes} min`}
          sub={`${result.wordCount} words`}
        />
        <StatCard
          label="High severity"
          value={String(result.bySeverity.high)}
          valueClass="text-[#f07178]"
          sub={`${result.bySeverity.medium} medium · ${result.bySeverity.low} low`}
        />
      </div>

      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <span
              key={cat}
              className="rounded-full border border-[#2e3648] bg-[#1a2030] px-3 py-1 text-xs text-[#8b95a8]"
            >
              {CATEGORY_LABELS[cat]}: {result.byCategory[cat]}
            </span>
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="rounded-2xl border border-[#2e3648] bg-[#12161e] overflow-hidden min-h-[400px] flex flex-col">
          <div className="border-b border-[#2e3648] px-4 py-3 flex items-center gap-2">
            <span className="text-sm font-medium text-[#e8ecf4]">Document</span>
            <span className="text-xs text-[#5c6678]">— highlighted passages</span>
          </div>
          <div
            ref={docRef}
            className="flex-1 overflow-auto p-4 sm:p-6 text-sm leading-relaxed text-[#c5cdd8] whitespace-pre-wrap"
            dangerouslySetInnerHTML={{ __html: result.highlightedHtml }}
          />
        </div>

        <aside className="flex flex-col gap-3 min-h-0">
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'high', 'medium', 'low'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => onFilterChange(f)}
                className={`rounded-lg px-2.5 py-1 text-xs capitalize transition ${
                  filter === f
                    ? 'bg-[#d4a054]/20 text-[#d4a054] border border-[#d4a054]/40'
                    : 'border border-[#2e3648] text-[#8b95a8] hover:text-[#e8ecf4]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-auto space-y-3 max-h-[520px] pr-1">
            {findings.length === 0 ? (
              <p className="text-sm text-[#8b95a8] rounded-xl border border-[#2e3648] p-4">
                No flags in this filter. Try &quot;all&quot; or paste a longer document.
              </p>
            ) : (
              findings.map((f) => (
                <FindingCard
                  key={`${f.ruleId}-${f.start}`}
                  finding={f}
                  active={activeFinding === `${f.ruleId}-${f.start}`}
                  onClick={() => onSelectFinding(f)}
                />
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  sub,
  valueClass = 'text-[#e8ecf4]',
}: {
  label: string
  value: string
  sub?: string
  valueClass?: string
}) {
  return (
    <div className="rounded-xl border border-[#2e3648] bg-[#12161e]/80 p-4">
      <p className="text-xs uppercase tracking-wide text-[#8b95a8]">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${valueClass}`}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-[#5c6678]">{sub}</p>}
    </div>
  )
}

function FindingCard({
  finding,
  active,
  onClick,
}: {
  finding: Match
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left rounded-xl border p-4 transition ${
        active
          ? 'border-[#d4a054] bg-[#222a3c]'
          : 'border-[#2e3648] bg-[#1a2030] hover:border-[#3d4658]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-medium text-[#e8ecf4] text-sm">{finding.title}</span>
        <span
          className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] uppercase font-semibold ${SEVERITY_STYLES[finding.severity]}`}
        >
          {finding.severity}
        </span>
      </div>
      <p className="mt-2 text-xs text-[#8b95a8] leading-relaxed">{finding.explanation}</p>
      <p className="mt-2 text-xs text-[#d4a054]/90">
        <span className="text-[#5c6678]">Tip: </span>
        {finding.tip}
      </p>
      <p className="mt-2 text-[10px] text-[#5c6678] truncate font-mono">
        &ldquo;{finding.matchedText}&rdquo;
      </p>
    </button>
  )
}
