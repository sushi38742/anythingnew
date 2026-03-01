import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

export function ToolHeader({
  icon,
  title,
  desc,
  accentColor = '#a855f7',
}: {
  icon: React.ReactNode
  title: string
  desc: string
  accentColor?: string
}) {
  return (
    <div style={{ marginBottom: 28, display: 'flex', alignItems: 'flex-start', gap: 14 }}>
      <div
        style={{
          width: 46,
          height: 46,
          background: `${accentColor}18`,
          borderRadius: 13,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          border: `1px solid ${accentColor}30`,
          boxShadow: `0 0 24px ${accentColor}20`,
        }}
      >
        {icon}
      </div>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#f1f5f9', margin: 0, letterSpacing: '-0.4px' }}>
          {title}
        </h1>
        <p style={{ fontSize: 13, color: '#64748b', margin: 0, marginTop: 5 }}>{desc}</p>
      </div>
    </div>
  )
}

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* fallback */
    }
  }

  return (
    <button
      onClick={copy}
      className="ds-btn-secondary"
      style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, padding: '7px 14px' }}
    >
      {copied ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
      {copied ? 'Copied!' : label}
    </button>
  )
}

export function SeverityBadge({ severity }: { severity: 'critical' | 'high' | 'medium' | 'low' }) {
  const map = {
    critical: { bg: 'rgba(244,63,94,0.15)', border: 'rgba(244,63,94,0.25)', color: '#f43f5e', label: 'Critical' },
    high:     { bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.25)', color: '#f59e0b', label: 'High' },
    medium:   { bg: 'rgba(250,204,21,0.15)', border: 'rgba(250,204,21,0.2)',  color: '#fbbf24', label: 'Medium' },
    low:      { bg: 'rgba(99,102,241,0.15)', border: 'rgba(99,102,241,0.25)', color: '#818cf8', label: 'Low' },
  }
  const s = map[severity]
  return (
    <span
      style={{
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: '0.5px',
        textTransform: 'uppercase',
        padding: '3px 8px',
        borderRadius: 6,
        background: s.bg,
        border: `1px solid ${s.border}`,
        color: s.color,
      }}
    >
      {s.label}
    </span>
  )
}

export function Card({ children, style = {} }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div
      className="glass"
      style={{ borderRadius: 16, padding: 24, ...style }}
    >
      {children}
    </div>
  )
}

export function Label({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontSize: 11,
        fontWeight: 600,
        color: '#64748b',
        letterSpacing: '0.6px',
        textTransform: 'uppercase',
        marginBottom: 8,
      }}
    >
      {children}
    </div>
  )
}
