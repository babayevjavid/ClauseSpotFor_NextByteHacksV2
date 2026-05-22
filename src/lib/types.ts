export type Severity = 'high' | 'medium' | 'low'
export type Category = 'privacy' | 'money' | 'legal' | 'changes' | 'rights'

export interface ClauseRule {
  id: string
  pattern: RegExp
  severity: Severity
  category: Category
  title: string
  explanation: string
  tip: string
}

export interface Match {
  ruleId: string
  start: number
  end: number
  matchedText: string
  severity: Severity
  category: Category
  title: string
  explanation: string
  tip: string
}

export interface AnalysisResult {
  matches: Match[]
  riskScore: number
  riskLabel: string
  readTimeMinutes: number
  wordCount: number
  byCategory: Record<Category, number>
  bySeverity: Record<Severity, number>
  highlightedHtml: string
}
