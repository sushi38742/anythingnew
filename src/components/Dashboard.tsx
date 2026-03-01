import {
  Shield,
  Key,
  Search,
  Hash,
  Lock,
  Shuffle,
  FileCode,
  Binary,
  CheckSquare,
  ChevronRight,
  TrendingUp,
  Zap,
  ShieldCheck,
} from 'lucide-react'
import type { ToolId } from '../App'

interface DashboardProps {
  onNavigate: (tool: ToolId) => void
  progress: number
}

const TOOLS = [
  {
    id: 'password-analyzer' as ToolId,
    icon: Key,
    label: 'Password Analyzer',
    desc: 'Evaluate strength, entropy & crack time',
    color: '#a855f7',
    bg: 'rgba(168,85,247,0.1)',
  },
  {
    id: 'data-scanner' as ToolId,
    icon: Search,
    label: 'Data Scanner',
    desc: 'Find exposed secrets & sensitive patterns',
    color: '#f43f5e',
    bg: 'rgba(244,63,94,0.1)',
  },
  {
    id: 'jwt-decoder' as ToolId,
    icon: FileCode,
    label: 'JWT Decoder',
    desc: 'Decode, analyze & validate JWT tokens',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.1)',
  },
  {
    id: 'password-generator' as ToolId,
    icon: Shuffle,
    label: 'Password Generator',
    desc: 'Cryptographically secure password creation',
    color: '#22d3ee',
    bg: 'rgba(34,211,238,0.1)',
  },
  {
    id: 'hash-tool' as ToolId,
    icon: Hash,
    label: 'Hash Generator',
    desc: 'SHA-1 / SHA-256 / SHA-384 / SHA-512',
    color: '#10b981',
    bg: 'rgba(16,185,129,0.1)',
  },
  {
    id: 'base64' as ToolId,
    icon: Binary,
    label: 'Base64 Tool',
    desc: 'Encode & decode Base64 / URL-safe Base64',
    color: '#8b5cf6',
    bg: 'rgba(139,92,246,0.1)',
  },
  {
    id: 'encryption' as ToolId,
    icon: Lock,
    label: 'AES-256 Encryption',
    desc: 'Encrypt & decrypt data with AES-256-GCM',
    color: '#a855f7',
    bg: 'rgba(168,85,247,0.1)',
  },
  {
    id: 'checklist' as ToolId,
    icon: CheckSquare,
    label: 'Hardening Checklist',
    desc: 'Track your data security hardening progress',
    color: '#10b981',
    bg: 'rgba(16,185,129,0.1)',
  },
]

export default function Dashboard({ onNavigate, progress }: DashboardProps) {
  const scoreColor =
    progress >= 80 ? '#10b981' : progress >= 50 ? '#f59e0b' : progress > 0 ? '#f43f5e' : '#374151'

  return (
    <div
      style={{ padding: '36px 40px', maxWidth: 1080, margin: '0 auto' }}
      className="animate-fade-in-up"
    >
      {/* Hero */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
        <div
          style={{
            width: 58,
            height: 58,
            background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
            borderRadius: 17,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 40px rgba(168,85,247,0.45)',
            flexShrink: 0,
          }}
          className="animate-float"
        >
          <Shield size={28} color="white" />
        </div>
        <div>
          <h1
            style={{
              fontSize: 26,
              fontWeight: 700,
              color: '#f1f5f9',
              margin: 0,
              letterSpacing: '-0.5px',
            }}
          >
            Welcome to <span className="gradient-text">DataShield</span>
          </h1>
          <p style={{ fontSize: 14, color: '#4b5563', margin: '5px 0 0', lineHeight: 1.5 }}>
            All-in-one data hardening & security analysis suite — everything runs locally in your browser.
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 28 }}>
        <StatCard
          icon={<Zap size={17} color="#a855f7" />}
          label="Security Tools"
          value="9"
          sub="Available now"
          color="#a855f7"
        />
        <StatCard
          icon={<Lock size={17} color="#22d3ee" />}
          label="Encryption"
          value="AES-256"
          sub="GCM + PBKDF2"
          color="#22d3ee"
        />
        <StatCard
          icon={<TrendingUp size={17} color={scoreColor} />}
          label="Hardening Score"
          value={`${progress}%`}
          sub={
            progress === 0
              ? 'Open checklist to start'
              : progress >= 80
              ? 'Excellent!'
              : progress >= 50
              ? 'Good progress'
              : 'Keep going!'
          }
          color={scoreColor}
        />
      </div>

      {/* Progress bar (only when checklist started) */}
      {progress > 0 && (
        <div className="glass" style={{ borderRadius: 14, padding: '16px 20px', marginBottom: 28 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={15} color={scoreColor} />
              <span style={{ fontSize: 13, fontWeight: 600, color: '#94a3b8' }}>
                Hardening Progress
              </span>
            </div>
            <span style={{ fontSize: 13, fontWeight: 700, color: scoreColor }}>{progress}%</span>
          </div>
          <div className="strength-bar">
            <div
              className="strength-fill"
              style={{
                width: `${progress}%`,
                background: `linear-gradient(90deg, ${scoreColor}80, ${scoreColor})`,
              }}
            />
          </div>
        </div>
      )}

      {/* Tools grid */}
      <div>
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: '#1f2937',
            letterSpacing: '1.2px',
            textTransform: 'uppercase',
            marginBottom: 14,
          }}
        >
          Security Tools
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: 12,
          }}
        >
          {TOOLS.map(tool => {
            const Icon = tool.icon
            return (
              <button
                key={tool.id}
                onClick={() => onNavigate(tool.id)}
                style={{
                  borderRadius: 14,
                  padding: '18px 18px 16px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  border: '1px solid rgba(255,255,255,0.07)',
                  background: 'rgba(255,255,255,0.035)',
                  transition: 'all 0.2s ease',
                  outline: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  fontFamily: 'Inter, sans-serif',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.065)'
                  e.currentTarget.style.borderColor = `${tool.color}35`
                  e.currentTarget.style.transform = 'translateY(-2px)'
                  e.currentTarget.style.boxShadow = `0 8px 32px ${tool.color}12`
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.035)'
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                <div
                  style={{
                    width: 38,
                    height: 38,
                    background: tool.bg,
                    borderRadius: 10,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 12,
                  }}
                >
                  <Icon size={17} color={tool.color} />
                </div>
                <div
                  style={{ fontSize: 13, fontWeight: 600, color: '#f1f5f9', marginBottom: 5 }}
                >
                  {tool.label}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: '#4b5563',
                    lineHeight: 1.45,
                    flex: 1,
                  }}
                >
                  {tool.desc}
                </div>
                <div
                  style={{
                    marginTop: 12,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 3,
                    color: tool.color,
                    fontSize: 12,
                    fontWeight: 600,
                    opacity: 0.8,
                  }}
                >
                  Open <ChevronRight size={11} />
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ReactNode
  label: string
  value: string
  sub: string
  color: string
}) {
  return (
    <div className="glass" style={{ borderRadius: 14, padding: '18px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <div
          style={{
            width: 30,
            height: 30,
            background: `${color}18`,
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon}
        </div>
        <span style={{ fontSize: 12, color: '#4b5563', fontWeight: 500 }}>{label}</span>
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color: '#f1f5f9', letterSpacing: '-0.5px' }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: '#374151', marginTop: 3 }}>{sub}</div>
    </div>
  )
}
