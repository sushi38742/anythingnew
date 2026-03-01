import {
  Shield,
  LayoutDashboard,
  Key,
  Shuffle,
  Hash,
  Lock,
  Search,
  FileCode,
  Binary,
  CheckSquare,
  type LucideIcon,
} from 'lucide-react'
import type { ToolId } from '../App'

interface NavItem {
  id: ToolId
  label: string
  icon: LucideIcon
  category?: string
  accent?: string
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard',          label: 'Dashboard',           icon: LayoutDashboard },
  { id: 'password-analyzer',  label: 'Password Analyzer',   icon: Key,          category: 'Analyze',  accent: '#a855f7' },
  { id: 'data-scanner',       label: 'Data Scanner',        icon: Search,       category: 'Analyze',  accent: '#f43f5e' },
  { id: 'jwt-decoder',        label: 'JWT Decoder',         icon: FileCode,     category: 'Analyze',  accent: '#f59e0b' },
  { id: 'password-generator', label: 'Password Generator',  icon: Shuffle,      category: 'Generate', accent: '#22d3ee' },
  { id: 'hash-tool',          label: 'Hash Generator',      icon: Hash,         category: 'Generate', accent: '#10b981' },
  { id: 'base64',             label: 'Base64 Tool',         icon: Binary,       category: 'Generate', accent: '#8b5cf6' },
  { id: 'encryption',         label: 'AES Encryption',      icon: Lock,         category: 'Protect',  accent: '#a855f7' },
  { id: 'checklist',          label: 'Hardening Checklist', icon: CheckSquare,  category: 'Harden',   accent: '#10b981' },
]

interface SidebarProps {
  activeTool: ToolId
  onToolSelect: (tool: ToolId) => void
}

export default function Sidebar({ activeTool, onToolSelect }: SidebarProps) {
  const categories = ['Analyze', 'Generate', 'Protect', 'Harden']

  return (
    <aside
      style={{
        width: 232,
        minWidth: 232,
        height: '100vh',
        background: 'rgba(5, 5, 12, 0.98)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: '20px 16px 18px',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 38,
              height: 38,
              background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
              borderRadius: 11,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 24px rgba(168,85,247,0.45)',
              flexShrink: 0,
            }}
          >
            <Shield size={20} color="white" />
          </div>
          <div>
            <div
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: '#f1f5f9',
                letterSpacing: '-0.3px',
                lineHeight: 1.2,
              }}
            >
              DataShield
            </div>
            <div
              style={{
                fontSize: 10,
                color: '#6366f1',
                fontWeight: 600,
                letterSpacing: '1.2px',
                textTransform: 'uppercase',
              }}
            >
              Security Suite
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '10px 8px' }}>
        {/* Dashboard */}
        {NAV_ITEMS.filter(i => !i.category).map(item => (
          <NavBtn key={item.id} item={item} active={activeTool === item.id} onClick={() => onToolSelect(item.id)} />
        ))}

        {categories.map(cat => {
          const items = NAV_ITEMS.filter(i => i.category === cat)
          if (!items.length) return null
          return (
            <div key={cat}>
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: '#1f2937',
                  letterSpacing: '1.2px',
                  textTransform: 'uppercase',
                  padding: '14px 10px 5px',
                }}
              >
                {cat}
              </div>
              {items.map(item => (
                <NavBtn
                  key={item.id}
                  item={item}
                  active={activeTool === item.id}
                  onClick={() => onToolSelect(item.id)}
                />
              ))}
            </div>
          )
        })}
      </nav>

      {/* Footer */}
      <div
        style={{
          padding: '12px 16px',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ fontSize: 11, color: '#1f2937' }}>v1.0.0</span>
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            padding: '3px 9px',
            background: 'rgba(16,185,129,0.12)',
            border: '1px solid rgba(16,185,129,0.2)',
            borderRadius: 20,
            color: '#10b981',
            letterSpacing: '0.5px',
          }}
        >
          Secure
        </span>
      </div>
    </aside>
  )
}

function NavBtn({
  item,
  active,
  onClick,
}: {
  item: NavItem
  active: boolean
  onClick: () => void
}) {
  const Icon = item.icon
  return (
    <button
      onClick={onClick}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 9,
        padding: '8px 10px',
        borderRadius: 9,
        border: 'none',
        borderLeft: active ? `2px solid ${item.accent || '#a855f7'}` : '2px solid transparent',
        cursor: 'pointer',
        background: active ? `${item.accent || '#a855f7'}18` : 'transparent',
        color: active ? (item.accent || '#a855f7') : '#4b5563',
        fontSize: 13,
        fontWeight: active ? 600 : 400,
        textAlign: 'left',
        transition: 'all 0.15s',
        marginBottom: 1,
        outline: 'none',
        fontFamily: 'Inter, sans-serif',
      }}
      onMouseEnter={e => {
        if (!active) {
          e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
          e.currentTarget.style.color = '#94a3b8'
        }
      }}
      onMouseLeave={e => {
        if (!active) {
          e.currentTarget.style.background = 'transparent'
          e.currentTarget.style.color = '#4b5563'
        }
      }}
    >
      <Icon size={14} />
      <span style={{ flex: 1 }}>{item.label}</span>
    </button>
  )
}
