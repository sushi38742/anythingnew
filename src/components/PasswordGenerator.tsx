import { useState, useCallback } from 'react'
import { Shuffle, RefreshCw, Copy, Check } from 'lucide-react'
import { ToolHeader, Card, Label } from './ui'

interface Options {
  length: number
  lowercase: boolean
  uppercase: boolean
  digits: boolean
  symbols: boolean
  excludeAmbiguous: boolean
}

function generatePassword(opts: Options): string {
  let charset = ''
  if (opts.lowercase) charset += opts.excludeAmbiguous ? 'abcdefghjkmnpqrstuvwxyz' : 'abcdefghijklmnopqrstuvwxyz'
  if (opts.uppercase) charset += opts.excludeAmbiguous ? 'ABCDEFGHJKLMNPQRSTUVWXYZ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  if (opts.digits)    charset += opts.excludeAmbiguous ? '23456789' : '0123456789'
  if (opts.symbols)   charset += '!@#$%^&*()-_=+[]{}|;:,.<>?'
  if (!charset) return ''

  const arr = new Uint32Array(opts.length)
  crypto.getRandomValues(arr)
  return Array.from(arr, x => charset[x % charset.length]).join('')
}

function calcEntropy(opts: Options): number {
  let size = 0
  if (opts.lowercase) size += opts.excludeAmbiguous ? 23 : 26
  if (opts.uppercase) size += opts.excludeAmbiguous ? 23 : 26
  if (opts.digits)    size += opts.excludeAmbiguous ? 8 : 10
  if (opts.symbols)   size += 30
  return size > 0 ? opts.length * Math.log2(size) : 0
}

const DEFAULT_OPTS: Options = {
  length: 20,
  lowercase: true,
  uppercase: true,
  digits: true,
  symbols: true,
  excludeAmbiguous: false,
}

export default function PasswordGenerator() {
  const [opts, setOpts] = useState<Options>(DEFAULT_OPTS)
  const [passwords, setPasswords] = useState<string[]>(() => [generatePassword(DEFAULT_OPTS)])
  const [copied, setCopied] = useState<number | null>(null)

  const regenerate = useCallback(() => {
    setPasswords(Array.from({ length: 5 }, () => generatePassword(opts)))
  }, [opts])

  const copy = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(idx)
      setTimeout(() => setCopied(null), 2000)
    } catch { /* */ }
  }

  const entropy = calcEntropy(opts)
  const entropyLabel =
    entropy < 40 ? { label: 'Weak', color: '#f43f5e' } :
    entropy < 60 ? { label: 'Fair', color: '#f59e0b' } :
    entropy < 80 ? { label: 'Good', color: '#22d3ee' } :
                   { label: 'Excellent', color: '#10b981' }

  return (
    <div style={{ padding: '36px 40px', maxWidth: 680, margin: '0 auto' }} className="animate-fade-in-up">
      <ToolHeader
        icon={<Shuffle size={21} color="#22d3ee" />}
        title="Password Generator"
        desc="Generate cryptographically secure passwords using the Web Crypto API"
        accentColor="#22d3ee"
      />

      {/* Config */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <Label>Length</Label>
            <span style={{ fontSize: 20, fontWeight: 700, color: '#a855f7', fontFamily: 'JetBrains Mono, monospace' }}>
              {opts.length}
            </span>
          </div>
          <input
            type="range"
            min={8}
            max={128}
            value={opts.length}
            onChange={e => setOpts(o => ({ ...o, length: +e.target.value }))}
            style={{ width: '100%' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#374151', marginTop: 4 }}>
            <span>8</span><span>128</span>
          </div>
        </div>

        <Label>Character Sets</Label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
          {(
            [
              { key: 'lowercase',        label: 'Lowercase (a–z)' },
              { key: 'uppercase',        label: 'Uppercase (A–Z)' },
              { key: 'digits',           label: 'Numbers (0–9)' },
              { key: 'symbols',          label: 'Symbols (!@#$…)' },
              { key: 'excludeAmbiguous', label: 'Exclude ambiguous (0, O, l, 1)' },
            ] as { key: keyof Options; label: string }[]
          ).map(({ key, label }) => (
            <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 9, cursor: 'pointer', fontSize: 13, color: '#94a3b8' }}>
              <input
                type="checkbox"
                checked={opts[key] as boolean}
                onChange={e => setOpts(o => ({ ...o, [key]: e.target.checked }))}
              />
              {label}
            </label>
          ))}
        </div>

        {/* Entropy display */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 14px',
            background: `${entropyLabel.color}10`,
            border: `1px solid ${entropyLabel.color}25`,
            borderRadius: 10,
          }}
        >
          <div>
            <div style={{ fontSize: 11, color: '#4b5563', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
              Entropy
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: entropyLabel.color, fontFamily: 'JetBrains Mono, monospace' }}>
              {entropy.toFixed(1)} bits
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div className="strength-bar">
              <div
                className="strength-fill"
                style={{
                  width: `${Math.min((entropy / 128) * 100, 100)}%`,
                  background: `linear-gradient(90deg, ${entropyLabel.color}80, ${entropyLabel.color})`,
                }}
              />
            </div>
          </div>
          <span style={{ fontSize: 12, fontWeight: 700, color: entropyLabel.color }}>{entropyLabel.label}</span>
        </div>
      </Card>

      {/* Generate button */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <button className="ds-btn-primary" onClick={regenerate} style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, justifyContent: 'center' }}>
          <RefreshCw size={14} />
          Generate 5 Passwords
        </button>
      </div>

      {/* Results */}
      {passwords.map((pw, i) => (
        <div
          key={i}
          className="glass"
          style={{
            borderRadius: 12,
            padding: '14px 16px',
            marginBottom: 8,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div
            style={{
              flex: 1,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 13,
              color: '#22d3ee',
              wordBreak: 'break-all',
              letterSpacing: '0.5px',
            }}
          >
            {pw}
          </div>
          <button
            onClick={() => copy(pw, i)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: copied === i ? '#10b981' : '#4b5563',
              padding: '4px 8px',
              borderRadius: 6,
              transition: 'color 0.2s',
              flexShrink: 0,
            }}
          >
            {copied === i ? <Check size={15} /> : <Copy size={15} />}
          </button>
        </div>
      ))}

      {passwords.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#1f2937' }}>
          <Shuffle size={36} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.3 }} />
          <div style={{ fontSize: 13 }}>Enable at least one character set to generate passwords</div>
        </div>
      )}
    </div>
  )
}
