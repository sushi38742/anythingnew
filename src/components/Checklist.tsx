import { useState, useEffect } from 'react'
import { CheckSquare, ChevronDown, ChevronRight, Info, RotateCcw } from 'lucide-react'
import { ToolHeader, Card } from './ui'

interface CheckItem {
  id: string
  title: string
  tip: string
  checked: boolean
}

interface Category {
  id: string
  label: string
  color: string
  items: CheckItem[]
}

const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'passwords',
    label: 'Passwords & Authentication',
    color: '#a855f7',
    items: [
      { id: 'pw1', title: 'Use 16+ character passwords for all accounts',       tip: 'Longer passwords exponentially increase crack time. Use the Password Generator tool!', checked: false },
      { id: 'pw2', title: 'Enable MFA/2FA on all critical accounts',            tip: 'MFA blocks 99.9% of automated attacks. Use TOTP apps (Authy, Google Authenticator) over SMS.', checked: false },
      { id: 'pw3', title: 'Use a password manager',                              tip: 'Never reuse passwords. Tools like Bitwarden (free), 1Password, or KeePass generate and store unique passwords securely.', checked: false },
      { id: 'pw4', title: 'Change all default credentials',                      tip: 'Default passwords on routers, databases, and services are the first things attackers try.', checked: false },
      { id: 'pw5', title: 'Rotate API keys and secrets every 90 days',          tip: 'Regularly rotating keys limits the damage window if a key is compromised.', checked: false },
      { id: 'pw6', title: 'Implement account lockout after failed logins',      tip: 'Lock accounts after 5–10 consecutive failures to prevent brute-force attacks.', checked: false },
    ],
  },
  {
    id: 'encryption',
    label: 'Encryption & Data Protection',
    color: '#22d3ee',
    items: [
      { id: 'enc1', title: 'Encrypt sensitive data at rest (AES-256)',          tip: 'Encrypt database fields, files, and storage volumes containing sensitive or PII data.', checked: false },
      { id: 'enc2', title: 'Use TLS 1.2+ for all data in transit',              tip: 'Disable TLS 1.0/1.1 and SSLv3. Prefer TLS 1.3. Use HSTS to enforce HTTPS.', checked: false },
      { id: 'enc3', title: 'Enable full-disk encryption on all devices',        tip: 'FileVault (macOS), BitLocker (Windows), or LUKS (Linux). Essential for laptops.', checked: false },
      { id: 'enc4', title: 'Encrypt all backups',                               tip: 'Unencrypted backups are an easy target. Ensure backup data is encrypted at rest.', checked: false },
      { id: 'enc5', title: 'Use encrypted communication channels',              tip: 'Prefer end-to-end encrypted apps (Signal) for sensitive communications.', checked: false },
    ],
  },
  {
    id: 'access',
    label: 'Access Control',
    color: '#f59e0b',
    items: [
      { id: 'ac1', title: 'Apply principle of least privilege (PoLP)',          tip: 'Users, services, and processes should have only the minimum permissions needed.', checked: false },
      { id: 'ac2', title: 'Audit user permissions quarterly',                   tip: 'Remove unnecessary access. Revoke departed employees immediately.', checked: false },
      { id: 'ac3', title: 'Disable/remove inactive user accounts',              tip: 'Dormant accounts are entry points for attackers. Review monthly.', checked: false },
      { id: 'ac4', title: 'Implement role-based access control (RBAC)',         tip: 'Assign permissions to roles, not individual users, for easier auditing.', checked: false },
      { id: 'ac5', title: 'Log all authentication attempts (success + failure)', tip: 'Maintain audit logs for at least 90 days. Alert on anomalies.', checked: false },
    ],
  },
  {
    id: 'network',
    label: 'Network Security',
    color: '#10b981',
    items: [
      { id: 'net1', title: 'Enable and configure firewall on all systems',      tip: 'Default-deny inbound. Only open ports you explicitly need.', checked: false },
      { id: 'net2', title: 'Disable unused ports and services',                 tip: 'Run a port scan on your systems and disable everything unnecessary.', checked: false },
      { id: 'net3', title: 'Use VPN for all remote access',                     tip: 'Never expose admin interfaces publicly. Use MFA-protected VPN.', checked: false },
      { id: 'net4', title: 'Segment network with VLANs',                        tip: 'Isolate critical systems. Breached IoT devices shouldn\'t reach production servers.', checked: false },
      { id: 'net5', title: 'Monitor network traffic for anomalies',             tip: 'Use IDS/IPS tools. Alert on unusual outbound connections or data volumes.', checked: false },
    ],
  },
  {
    id: 'application',
    label: 'Application Security',
    color: '#f43f5e',
    items: [
      { id: 'app1', title: 'Keep all software and dependencies up to date',     tip: 'Enable auto-updates. Patch critical CVEs within 24 hours. Use Dependabot.', checked: false },
      { id: 'app2', title: 'Set secure HTTP security headers',                  tip: 'Add HSTS, CSP, X-Frame-Options, X-Content-Type-Options to all responses.', checked: false },
      { id: 'app3', title: 'Validate and sanitize all user inputs',             tip: 'Never trust user input. Validate server-side. Use parameterized queries.', checked: false },
      { id: 'app4', title: 'Never commit secrets or credentials to git',        tip: 'Use env vars or a secrets manager. Add .env to .gitignore. Use pre-commit hooks.', checked: false },
      { id: 'app5', title: 'Perform regular security code reviews (SAST)',      tip: 'Use tools like Semgrep, SonarQube, or Snyk to find vulnerabilities automatically.', checked: false },
    ],
  },
  {
    id: 'backup',
    label: 'Backup & Recovery',
    color: '#8b5cf6',
    items: [
      { id: 'bk1', title: 'Follow the 3-2-1 backup rule',                      tip: '3 copies, on 2 different media types, with 1 off-site (e.g. cloud + external drive + remote).', checked: false },
      { id: 'bk2', title: 'Test backup restoration regularly',                  tip: 'Backups that have never been restored are unreliable. Test quarterly.', checked: false },
      { id: 'bk3', title: 'Automate backups and monitor success',               tip: 'Get alerts when backups fail. Don\'t rely on manual checks.', checked: false },
      { id: 'bk4', title: 'Document and rehearse disaster recovery plan',       tip: 'Know your RTO/RPO. Practice recovering from a total outage scenario.', checked: false },
    ],
  },
]

const STORAGE_KEY = 'datashield-checklist-v2'

function loadCategories(): Category[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_CATEGORIES
    const saved: Record<string, boolean> = JSON.parse(raw)
    return DEFAULT_CATEGORIES.map(cat => ({
      ...cat,
      items: cat.items.map(item => ({ ...item, checked: saved[item.id] ?? false })),
    }))
  } catch {
    return DEFAULT_CATEGORIES
  }
}

interface ChecklistProps {
  onProgressChange: (progress: number) => void
}

export default function Checklist({ onProgressChange }: ChecklistProps) {
  const [categories, setCategories] = useState<Category[]>(loadCategories)
  const [expanded, setExpanded] = useState<Record<string, boolean>>(
    Object.fromEntries(DEFAULT_CATEGORIES.map(c => [c.id, true]))
  )
  const [showTip, setShowTip] = useState<string | null>(null)

  // Persist and report progress
  useEffect(() => {
    const allItems = categories.flatMap(c => c.items)
    const checkedIds = allItems.filter(i => i.checked).map(i => i.id)
    const map: Record<string, boolean> = {}
    checkedIds.forEach(id => { map[id] = true })
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map))

    const progress = Math.round((checkedIds.length / allItems.length) * 100)
    onProgressChange(progress)
  }, [categories, onProgressChange])

  const toggle = (catId: string, itemId: string) => {
    setCategories(cats =>
      cats.map(cat =>
        cat.id !== catId ? cat : {
          ...cat,
          items: cat.items.map(item =>
            item.id !== itemId ? item : { ...item, checked: !item.checked }
          ),
        }
      )
    )
  }

  const reset = () => {
    setCategories(DEFAULT_CATEGORIES)
    setShowTip(null)
  }

  const allItems = categories.flatMap(c => c.items)
  const checkedCount = allItems.filter(i => i.checked).length
  const progress = Math.round((checkedCount / allItems.length) * 100)

  const scoreColor =
    progress >= 80 ? '#10b981' :
    progress >= 50 ? '#f59e0b' :
    progress > 0   ? '#f43f5e' : '#374151'

  return (
    <div style={{ padding: '36px 40px', maxWidth: 760, margin: '0 auto' }} className="animate-fade-in-up">
      <ToolHeader
        icon={<CheckSquare size={21} color="#10b981" />}
        title="Data Hardening Checklist"
        desc="A comprehensive security checklist to systematically harden your data and systems"
        accentColor="#10b981"
      />

      {/* Progress overview */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 13, color: '#64748b', marginBottom: 3 }}>Overall Progress</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: scoreColor, letterSpacing: '-0.5px' }}>
              {progress}%
              <span style={{ fontSize: 14, color: '#374151', fontWeight: 500, marginLeft: 8 }}>
                ({checkedCount}/{allItems.length} completed)
              </span>
            </div>
          </div>
          <button
            onClick={reset}
            className="ds-btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, padding: '7px 14px' }}
          >
            <RotateCcw size={13} />
            Reset
          </button>
        </div>
        <div className="strength-bar" style={{ height: 8, borderRadius: 4 }}>
          <div
            className="strength-fill"
            style={{
              width: `${progress}%`,
              borderRadius: 4,
              background: `linear-gradient(90deg, ${scoreColor}80, ${scoreColor})`,
            }}
          />
        </div>

        {/* Category progress pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
          {categories.map(cat => {
            const done = cat.items.filter(i => i.checked).length
            const pct = Math.round((done / cat.items.length) * 100)
            return (
              <div
                key={cat.id}
                style={{
                  fontSize: 11,
                  padding: '4px 10px',
                  borderRadius: 20,
                  background: `${cat.color}15`,
                  border: `1px solid ${cat.color}25`,
                  color: cat.color,
                  fontWeight: 600,
                }}
              >
                {cat.label.split(' ')[0]}: {done}/{cat.items.length}
                {pct === 100 && ' ✓'}
              </div>
            )
          })}
        </div>
      </Card>

      {/* Categories */}
      {categories.map(cat => {
        const done = cat.items.filter(i => i.checked).length
        const isOpen = expanded[cat.id]

        return (
          <Card key={cat.id} style={{ marginBottom: 12, padding: 0, overflow: 'hidden' }}>
            {/* Header */}
            <button
              onClick={() => setExpanded(e => ({ ...e, [cat.id]: !e[cat.id] }))}
              style={{
                width: '100%',
                padding: '16px 20px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                fontFamily: 'Inter, sans-serif',
                outline: 'none',
              }}
            >
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: cat.color,
                  flexShrink: 0,
                  boxShadow: `0 0 8px ${cat.color}60`,
                }}
              />
              <span style={{ fontSize: 14, fontWeight: 600, color: '#f1f5f9', flex: 1, textAlign: 'left' }}>
                {cat.label}
              </span>
              <span style={{ fontSize: 12, color: '#64748b' }}>
                {done}/{cat.items.length}
              </span>
              {/* Mini progress */}
              <div style={{ width: 60, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    borderRadius: 2,
                    width: `${(done / cat.items.length) * 100}%`,
                    background: cat.color,
                    transition: 'width 0.4s ease',
                  }}
                />
              </div>
              {isOpen ? <ChevronDown size={15} color="#4b5563" /> : <ChevronRight size={15} color="#4b5563" />}
            </button>

            {/* Items */}
            {isOpen && (
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', padding: '8px 20px 14px' }}>
                {cat.items.map((item, idx) => (
                  <div key={item.id}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 12,
                        padding: '10px 0',
                        borderBottom: idx < cat.items.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                      }}
                    >
                      <input
                        type="checkbox"
                        id={item.id}
                        checked={item.checked}
                        onChange={() => toggle(cat.id, item.id)}
                        style={{ marginTop: 2 }}
                      />
                      <label
                        htmlFor={item.id}
                        style={{
                          flex: 1,
                          fontSize: 13,
                          color: item.checked ? '#4b5563' : '#cbd5e1',
                          textDecoration: item.checked ? 'line-through' : 'none',
                          cursor: 'pointer',
                          lineHeight: 1.5,
                        }}
                      >
                        {item.title}
                      </label>
                      <button
                        onClick={() => setShowTip(showTip === item.id ? null : item.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: showTip === item.id ? cat.color : '#374151',
                          padding: '2px 4px',
                          flexShrink: 0,
                          transition: 'color 0.15s',
                          display: 'flex',
                        }}
                      >
                        <Info size={14} />
                      </button>
                    </div>
                    {showTip === item.id && (
                      <div
                        style={{
                          margin: '0 0 8px 28px',
                          padding: '9px 12px',
                          background: `${cat.color}0d`,
                          border: `1px solid ${cat.color}20`,
                          borderRadius: 8,
                          fontSize: 12,
                          color: '#94a3b8',
                          lineHeight: 1.5,
                        }}
                      >
                        {item.tip}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        )
      })}
    </div>
  )
}
