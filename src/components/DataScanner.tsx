import { useState } from 'react'
import { Search, AlertTriangle, ShieldAlert, Info } from 'lucide-react'
import { ToolHeader, Card, Label, SeverityBadge } from './ui'

type Severity = 'critical' | 'high' | 'medium' | 'low'

interface Pattern {
  name: string
  category: string
  regex: RegExp
  severity: Severity
  tip: string
}

const PATTERNS: Pattern[] = [
  { name: 'AWS Access Key ID',      category: 'Cloud Credentials',  severity: 'critical', regex: /AKIA[0-9A-Z]{16}/g,                                    tip: 'Rotate this key immediately in the AWS Console.' },
  { name: 'AWS Secret Access Key',  category: 'Cloud Credentials',  severity: 'critical', regex: /(?<![A-Za-z0-9/+])[A-Za-z0-9/+]{40}(?![A-Za-z0-9/+])/g, tip: 'Often follows an Access Key ID. Treat as compromised.' },
  { name: 'Google API Key',         category: 'Cloud Credentials',  severity: 'critical', regex: /AIza[0-9A-Za-z\-_]{35}/g,                              tip: 'Restrict or rotate this key in Google Cloud Console.' },
  { name: 'GitHub Personal Token',  category: 'API Tokens',         severity: 'critical', regex: /ghp_[0-9a-zA-Z]{36}/g,                                 tip: 'Revoke at github.com/settings/tokens.' },
  { name: 'GitHub OAuth Token',     category: 'API Tokens',         severity: 'critical', regex: /gho_[0-9a-zA-Z]{36}/g,                                 tip: 'Revoke the OAuth application immediately.' },
  { name: 'GitHub App Token',       category: 'API Tokens',         severity: 'critical', regex: /ghs_[0-9a-zA-Z]{36}/g,                                 tip: 'Revoke in GitHub App settings.' },
  { name: 'Slack Bot Token',        category: 'API Tokens',         severity: 'critical', regex: /xoxb-[0-9]+-[0-9]+-[0-9a-zA-Z]+/g,                   tip: 'Revoke at api.slack.com/apps.' },
  { name: 'Slack User Token',       category: 'API Tokens',         severity: 'critical', regex: /xoxp-[0-9]+-[0-9]+-[0-9]+-[0-9a-fA-F]+/g,            tip: 'Revoke at api.slack.com/apps.' },
  { name: 'Stripe Secret Key',      category: 'Payment Keys',       severity: 'critical', regex: /sk_(live|test)_[0-9a-zA-Z]{24,}/g,                    tip: 'Rotate immediately in Stripe dashboard.' },
  { name: 'Stripe Publishable Key', category: 'Payment Keys',       severity: 'high',     regex: /pk_(live|test)_[0-9a-zA-Z]{24,}/g,                    tip: 'Consider restricting allowed domains.' },
  { name: 'Private Key Header',     category: 'Cryptographic Keys', severity: 'critical', regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/g, tip: 'Never commit private keys. Move to a secrets manager.' },
  { name: 'Certificate',            category: 'Cryptographic Keys', severity: 'medium',   regex: /-----BEGIN CERTIFICATE-----/g,                          tip: 'Verify this is intended to be public.' },
  { name: 'JWT Token',              category: 'Tokens',             severity: 'high',     regex: /eyJ[0-9a-zA-Z\-_]{10,}\.eyJ[0-9a-zA-Z\-_]{10,}\.[0-9a-zA-Z\-_.+/=]{10,}/g, tip: 'JWTs may contain user data. Ensure they are invalidated.' },
  { name: 'URL with Credentials',   category: 'Hardcoded Secrets',  severity: 'critical', regex: /[a-zA-Z]{2,20}:\/\/[^:\s"'@]{1,100}:[^@\s"']{1,100}@[^\s"']{3,}/g,         tip: 'Never embed credentials in URLs.' },
  { name: 'Password in Config',     category: 'Hardcoded Secrets',  severity: 'high',     regex: /(?:password|passwd|pwd)\s*[:=]\s*["']?[^\s"'`]{6,}["']?/gi,                 tip: 'Use environment variables or a secrets manager.' },
  { name: 'Generic Secret/Key',     category: 'Hardcoded Secrets',  severity: 'high',     regex: /(?:secret|api[_\-]?key|auth[_\-]?token|access[_\-]?token)\s*[:=]\s*["'][^"']{8,}["']/gi, tip: 'Move secrets to environment variables.' },
  { name: 'Credit Card Number',     category: 'Financial Data',     severity: 'critical', regex: /\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13}|6(?:011|5[0-9]{2})[0-9]{12}|3(?:0[0-5]|[68][0-9])[0-9]{11})\b/g, tip: 'PCI-DSS requires encryption of cardholder data.' },
  { name: 'Email Address',          category: 'Personal Data (PII)', severity: 'low',     regex: /[a-zA-Z0-9._%+\-]{1,64}@[a-zA-Z0-9.\-]{1,63}\.[a-zA-Z]{2,10}/g,           tip: 'Ensure GDPR/CCPA compliance for stored emails.' },
  { name: 'IPv4 Address',           category: 'Network',            severity: 'low',      regex: /\b(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b/g, tip: 'Verify internal IPs are not exposed publicly.' },
]

interface Finding {
  pattern: Pattern
  matches: string[]
}

function scan(text: string): Finding[] {
  const findings: Finding[] = []
  for (const p of PATTERNS) {
    const regex = new RegExp(p.regex.source, p.regex.flags)
    const matches = Array.from(new Set(text.match(regex) || []))
    if (matches.length > 0) {
      findings.push({ pattern: p, matches })
    }
  }
  return findings.sort((a, b) => {
    const order: Severity[] = ['critical', 'high', 'medium', 'low']
    return order.indexOf(a.pattern.severity) - order.indexOf(b.pattern.severity)
  })
}

function redact(text: string): string {
  if (text.length <= 8) return '***'
  return text.slice(0, 4) + '…' + text.slice(-4)
}

const SEVERITY_COUNTS = (findings: Finding[]) => {
  const counts: Record<Severity, number> = { critical: 0, high: 0, medium: 0, low: 0 }
  for (const f of findings) counts[f.pattern.severity] += f.matches.length
  return counts
}

export default function DataScanner() {
  const [text, setText] = useState('')
  const [findings, setFindings] = useState<Finding[] | null>(null)
  const [redactMatches, setRedactMatches] = useState(true)

  const runScan = () => {
    setFindings(scan(text))
  }

  const severityCounts = findings ? SEVERITY_COUNTS(findings) : null
  const totalFindings = findings ? findings.reduce((s, f) => s + f.matches.length, 0) : 0

  return (
    <div style={{ padding: '36px 40px', maxWidth: 800, margin: '0 auto' }} className="animate-fade-in-up">
      <ToolHeader
        icon={<Search size={21} color="#f43f5e" />}
        title="Sensitive Data Scanner"
        desc="Detect secrets, credentials, PII, and hardcoded sensitive data in text or code"
        accentColor="#f43f5e"
      />

      <Card style={{ marginBottom: 14 }}>
        <Label>Paste text, code, or config to scan</Label>
        <textarea
          className="ds-textarea"
          placeholder={`Paste your code, config files, logs, or any text here…\n\nExample patterns detected:\n  AWS keys, GitHub tokens, Slack tokens, Stripe keys\n  Private keys, JWTs, hardcoded passwords\n  Credit card numbers, emails, IPs`}
          value={text}
          onChange={e => { setText(e.target.value); setFindings(null) }}
          style={{ minHeight: 180 }}
        />
        <div style={{ display: 'flex', gap: 10, marginTop: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            className="ds-btn-primary"
            onClick={runScan}
            disabled={!text.trim()}
            style={{ opacity: text.trim() ? 1 : 0.5, display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <Search size={14} />
            Scan for Secrets
          </button>
          <button
            className="ds-btn-secondary"
            onClick={() => { setText(''); setFindings(null) }}
          >
            Clear
          </button>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: '#94a3b8', marginLeft: 4 }}>
            <input
              type="checkbox"
              checked={redactMatches}
              onChange={e => setRedactMatches(e.target.checked)}
            />
            Redact matched values
          </label>
        </div>
      </Card>

      {findings !== null && (
        <>
          {/* Summary */}
          <div
            style={{
              display: 'flex',
              gap: 12,
              marginBottom: 14,
              padding: '14px 18px',
              background: totalFindings > 0 ? 'rgba(244,63,94,0.08)' : 'rgba(16,185,129,0.08)',
              border: `1px solid ${totalFindings > 0 ? 'rgba(244,63,94,0.2)' : 'rgba(16,185,129,0.2)'}`,
              borderRadius: 12,
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            {totalFindings > 0
              ? <ShieldAlert size={18} color="#f43f5e" />
              : <Search size={18} color="#10b981" />
            }
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: totalFindings > 0 ? '#f43f5e' : '#10b981' }}>
                {totalFindings > 0
                  ? `${totalFindings} sensitive pattern${totalFindings !== 1 ? 's' : ''} found across ${findings.length} rule${findings.length !== 1 ? 's' : ''}`
                  : 'No sensitive patterns detected'}
              </div>
              {totalFindings === 0 && (
                <div style={{ fontSize: 12, color: '#4b5563', marginTop: 3 }}>
                  Scanned against {PATTERNS.length} pattern rules.
                </div>
              )}
            </div>
            {severityCounts && totalFindings > 0 && (
              <div style={{ display: 'flex', gap: 8 }}>
                {(Object.entries(severityCounts) as [Severity, number][]).filter(([, c]) => c > 0).map(([sev]) => (
                  <SeverityBadge key={sev} severity={sev} />
                ))}
              </div>
            )}
          </div>

          {/* Findings */}
          {findings.map((f, i) => (
            <Card key={i} style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <SeverityBadge severity={f.pattern.severity} />
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#f1f5f9' }}>{f.pattern.name}</span>
                  </div>
                  <div style={{ fontSize: 11, color: '#374151', marginTop: 4 }}>
                    Category: {f.pattern.category} · {f.matches.length} match{f.matches.length !== 1 ? 'es' : ''}
                  </div>
                </div>
                <AlertTriangle size={15} color="#f59e0b" style={{ flexShrink: 0 }} />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                {f.matches.slice(0, 6).map((m, j) => (
                  <span
                    key={j}
                    style={{
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: 11,
                      padding: '4px 10px',
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: 6,
                      color: '#22d3ee',
                    }}
                  >
                    {redactMatches ? redact(m) : m}
                  </span>
                ))}
                {f.matches.length > 6 && (
                  <span style={{ fontSize: 11, color: '#374151', padding: '4px 8px' }}>
                    +{f.matches.length - 6} more
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 7, padding: '8px 10px', background: 'rgba(245,158,11,0.07)', borderRadius: 8 }}>
                <Info size={12} color="#f59e0b" style={{ flexShrink: 0, marginTop: 2 }} />
                <span style={{ fontSize: 12, color: '#94a3b8' }}>{f.pattern.tip}</span>
              </div>
            </Card>
          ))}
        </>
      )}
    </div>
  )
}
