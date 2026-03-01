import { useState } from 'react'
import { Key, Eye, EyeOff, CheckCircle, XCircle, AlertTriangle } from 'lucide-react'
import { ToolHeader, Card, Label } from './ui'

interface Analysis {
  score: number
  entropy: number
  crackTime: string
  strength: { label: string; color: string }
  checks: {
    hasLower: boolean
    hasUpper: boolean
    hasDigit: boolean
    hasSymbol: boolean
    longEnough: boolean
    veryLong: boolean
    noRepeats: boolean
  }
  charsetSize: number
  recommendations: string[]
}

function formatCrackTime(seconds: number): string {
  if (seconds < 0.001) return 'Instantly'
  if (seconds < 1)     return 'Under a second'
  if (seconds < 60)    return `${Math.floor(seconds)} seconds`
  if (seconds < 3600)  return `${Math.floor(seconds / 60)} minutes`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours`
  if (seconds < 31536000)         return `${Math.floor(seconds / 86400)} days`
  if (seconds < 31536000 * 1000)  return `${Math.floor(seconds / 31536000)} years`
  if (seconds < 31536000 * 1e9)   return `${(seconds / 31536000 / 1000).toFixed(0)}K years`
  if (seconds < 31536000 * 1e12)  return `${(seconds / 31536000 / 1e9).toFixed(0)}B years`
  return 'Practically forever'
}

function analyzePassword(password: string): Analysis {
  const len = password.length
  const hasLower  = /[a-z]/.test(password)
  const hasUpper  = /[A-Z]/.test(password)
  const hasDigit  = /[0-9]/.test(password)
  const hasSymbol = /[^a-zA-Z0-9]/.test(password)
  const noRepeats = !/(.)\1{2,}/.test(password)

  let charsetSize = 0
  if (hasLower)  charsetSize += 26
  if (hasUpper)  charsetSize += 26
  if (hasDigit)  charsetSize += 10
  if (hasSymbol) charsetSize += 32

  const entropy = charsetSize > 0 ? len * Math.log2(charsetSize) : 0

  // Score 0-100
  let score = 0
  if (len >= 8)  score += 10
  if (len >= 12) score += 15
  if (len >= 16) score += 15
  if (len >= 20) score += 5
  if (hasLower)  score += 10
  if (hasUpper)  score += 10
  if (hasDigit)  score += 10
  if (hasSymbol) score += 20
  if (noRepeats) score += 5
  if (/^[a-zA-Z]+$/.test(password) && len < 16) score -= 5
  if (/^[0-9]+$/.test(password))               score -= 10
  score = Math.max(0, Math.min(100, score))

  const getStrength = (s: number) => {
    if (s < 20) return { label: 'Very Weak',    color: '#f43f5e' }
    if (s < 40) return { label: 'Weak',         color: '#f97316' }
    if (s < 60) return { label: 'Fair',         color: '#f59e0b' }
    if (s < 80) return { label: 'Strong',       color: '#22d3ee' }
    return          { label: 'Very Strong',  color: '#10b981' }
  }

  const combinations = charsetSize > 0 ? Math.pow(charsetSize, len) : 0
  const crackTime = formatCrackTime(combinations / 2 / 1e10)

  const recommendations: string[] = []
  if (len < 12)     recommendations.push('Use at least 12 characters (16+ recommended)')
  if (!hasUpper)    recommendations.push('Add uppercase letters (A–Z)')
  if (!hasLower)    recommendations.push('Add lowercase letters (a–z)')
  if (!hasDigit)    recommendations.push('Add numbers (0–9)')
  if (!hasSymbol)   recommendations.push('Add special characters (e.g. !@#$%^&*)')
  if (!noRepeats)   recommendations.push('Avoid repeating characters (e.g. "aaa")')

  return {
    score,
    entropy,
    crackTime,
    strength: getStrength(score),
    checks: { hasLower, hasUpper, hasDigit, hasSymbol, longEnough: len >= 12, veryLong: len >= 16, noRepeats },
    charsetSize,
    recommendations,
  }
}

export default function PasswordAnalyzer() {
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)

  const analysis = password.length > 0 ? analyzePassword(password) : null

  return (
    <div style={{ padding: '36px 40px', maxWidth: 680, margin: '0 auto' }} className="animate-fade-in-up">
      <ToolHeader
        icon={<Key size={21} color="#a855f7" />}
        title="Password Analyzer"
        desc="Real-time strength evaluation using entropy calculation and pattern analysis"
        accentColor="#a855f7"
      />

      {/* Input */}
      <Card style={{ marginBottom: 16 }}>
        <Label>Password to analyze</Label>
        <div style={{ position: 'relative' }}>
          <input
            type={show ? 'text' : 'password'}
            className="ds-input"
            style={{ paddingRight: 44 }}
            placeholder="Enter a password to analyze..."
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="off"
          />
          <button
            onClick={() => setShow(s => !s)}
            style={{
              position: 'absolute',
              right: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#4b5563',
              padding: 4,
              display: 'flex',
            }}
          >
            {show ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
        {analysis && (
          <div style={{ marginTop: 14 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 8,
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 700, color: analysis.strength.color }}>
                {analysis.strength.label}
              </span>
              <span style={{ fontSize: 13, color: '#64748b' }}>
                Score: <strong style={{ color: '#f1f5f9' }}>{analysis.score}</strong>/100
              </span>
            </div>
            <div className="strength-bar">
              <div
                className="strength-fill"
                style={{
                  width: `${analysis.score}%`,
                  background: `linear-gradient(90deg, ${analysis.strength.color}80, ${analysis.strength.color})`,
                }}
              />
            </div>
          </div>
        )}
      </Card>

      {analysis && (
        <>
          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 14 }}>
            <MiniStat label="Entropy" value={`${analysis.entropy.toFixed(1)} bits`} />
            <MiniStat label="Charset" value={`${analysis.charsetSize} chars`} />
            <MiniStat label="Crack Time" value={analysis.crackTime} color="#f59e0b" />
          </div>

          {/* Character checks */}
          <Card style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
              Character Analysis
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <CheckRow label="Lowercase (a–z)"   pass={analysis.checks.hasLower} />
              <CheckRow label="Uppercase (A–Z)"   pass={analysis.checks.hasUpper} />
              <CheckRow label="Numbers (0–9)"     pass={analysis.checks.hasDigit} />
              <CheckRow label="Symbols (!@#$…)"   pass={analysis.checks.hasSymbol} />
              <CheckRow label="12+ characters"    pass={analysis.checks.longEnough} />
              <CheckRow label="16+ characters"    pass={analysis.checks.veryLong} />
              <CheckRow label="No repeated chars" pass={analysis.checks.noRepeats} />
            </div>
          </Card>

          {/* Recommendations */}
          {analysis.recommendations.length > 0 && (
            <Card style={{ borderColor: 'rgba(245,158,11,0.2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <AlertTriangle size={15} color="#f59e0b" />
                <span style={{ fontSize: 13, fontWeight: 600, color: '#f59e0b' }}>
                  Recommendations
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {analysis.recommendations.map((rec, i) => (
                  <div
                    key={i}
                    style={{
                      fontSize: 13,
                      color: '#94a3b8',
                      paddingLeft: 12,
                      borderLeft: '2px solid rgba(245,158,11,0.3)',
                    }}
                  >
                    {rec}
                  </div>
                ))}
              </div>
            </Card>
          )}

          {analysis.recommendations.length === 0 && (
            <Card style={{ borderColor: 'rgba(16,185,129,0.2)', textAlign: 'center' }}>
              <CheckCircle size={28} color="#10b981" style={{ margin: '0 auto 10px', display: 'block' }} />
              <div style={{ fontSize: 14, fontWeight: 600, color: '#10b981' }}>Excellent password!</div>
              <div style={{ fontSize: 13, color: '#4b5563', marginTop: 4 }}>All security criteria met.</div>
            </Card>
          )}
        </>
      )}

      {!password && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#1f2937' }}>
          <Key size={42} style={{ margin: '0 auto 14px', display: 'block', opacity: 0.3 }} />
          <div style={{ fontSize: 14 }}>Enter a password above to begin analysis</div>
        </div>
      )}
    </div>
  )
}

function MiniStat({ label, value, color = '#f1f5f9' }: { label: string; value: string; color?: string }) {
  return (
    <div className="glass" style={{ borderRadius: 12, padding: '13px 15px' }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 6 }}>
        {label}
      </div>
      <div style={{ fontSize: 13, fontWeight: 700, color, fontFamily: 'JetBrains Mono, monospace' }}>
        {value}
      </div>
    </div>
  )
}

function CheckRow({ label, pass }: { label: string; pass: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
      {pass
        ? <CheckCircle size={14} color="#10b981" />
        : <XCircle    size={14} color="#374151" />}
      <span style={{ color: pass ? '#94a3b8' : '#374151' }}>{label}</span>
    </div>
  )
}
