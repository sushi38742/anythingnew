import { useState } from 'react'
import { Binary, ArrowDown, ArrowUp } from 'lucide-react'
import { ToolHeader, Card, Label, CopyButton } from './ui'

function encodeBase64(text: string, urlSafe: boolean): string {
  try {
    const encoded = btoa(unescape(encodeURIComponent(text)))
    if (urlSafe) return encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
    return encoded
  } catch {
    throw new Error('Encoding failed')
  }
}

function decodeBase64(text: string): string {
  try {
    const normalized = text.trim().replace(/-/g, '+').replace(/_/g, '/')
    return decodeURIComponent(escape(atob(normalized)))
  } catch {
    throw new Error('Invalid Base64 input')
  }
}

export default function Base64Tool() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')
  const [input, setInput] = useState('')
  const [urlSafe, setUrlSafe] = useState(false)
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')

  const process = () => {
    setError('')
    setOutput('')
    if (!input.trim()) return
    try {
      if (mode === 'encode') {
        setOutput(encodeBase64(input, urlSafe))
      } else {
        setOutput(decodeBase64(input))
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    }
  }

  const swap = () => {
    setMode(m => m === 'encode' ? 'decode' : 'encode')
    setInput(output)
    setOutput('')
    setError('')
  }

  return (
    <div style={{ padding: '36px 40px', maxWidth: 680, margin: '0 auto' }} className="animate-fade-in-up">
      <ToolHeader
        icon={<Binary size={21} color="#8b5cf6" />}
        title="Base64 Tool"
        desc="Encode and decode Base64 and URL-safe Base64 strings"
        accentColor="#8b5cf6"
      />

      {/* Mode selector */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        {(['encode', 'decode'] as const).map(m => (
          <button
            key={m}
            onClick={() => { setMode(m); setOutput(''); setError('') }}
            style={{
              padding: '8px 20px',
              borderRadius: 9,
              border: '1px solid',
              borderColor: mode === m ? '#8b5cf6' : 'rgba(255,255,255,0.1)',
              background: mode === m ? 'rgba(139,92,246,0.15)' : 'transparent',
              color: mode === m ? '#a78bfa' : '#64748b',
              fontSize: 13,
              fontWeight: mode === m ? 600 : 400,
              cursor: 'pointer',
              transition: 'all 0.15s',
              fontFamily: 'Inter, sans-serif',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            {m === 'encode' ? <ArrowDown size={13} /> : <ArrowUp size={13} />}
            {m === 'encode' ? 'Encode' : 'Decode'}
          </button>
        ))}
      </div>

      <Card style={{ marginBottom: 14 }}>
        <Label>{mode === 'encode' ? 'Plain text to encode' : 'Base64 to decode'}</Label>
        <textarea
          className="ds-textarea"
          placeholder={mode === 'encode' ? 'Enter text to encode…' : 'Paste Base64 string…'}
          value={input}
          onChange={e => { setInput(e.target.value); setOutput(''); setError('') }}
          style={{ minHeight: 120 }}
        />

        {mode === 'encode' && (
          <label style={{ display: 'flex', alignItems: 'center', gap: 9, marginTop: 12, cursor: 'pointer', fontSize: 13, color: '#94a3b8' }}>
            <input
              type="checkbox"
              checked={urlSafe}
              onChange={e => setUrlSafe(e.target.checked)}
            />
            URL-safe Base64 (replace <code style={{ color: '#8b5cf6', fontSize: 12 }}>+/=</code> with <code style={{ color: '#8b5cf6', fontSize: 12 }}>-_</code>)
          </label>
        )}

        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
          <button
            className="ds-btn-primary"
            onClick={process}
            disabled={!input.trim()}
            style={{ opacity: input.trim() ? 1 : 0.5 }}
          >
            {mode === 'encode' ? 'Encode' : 'Decode'}
          </button>
          {output && (
            <button className="ds-btn-secondary" onClick={swap}>
              Swap ⇄
            </button>
          )}
        </div>
      </Card>

      {error && (
        <Card style={{ borderColor: 'rgba(244,63,94,0.25)', marginBottom: 14 }}>
          <div style={{ color: '#f43f5e', fontSize: 13 }}>⚠ {error}</div>
        </Card>
      )}

      {output && (
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Label>{mode === 'encode' ? 'Base64 output' : 'Decoded text'}</Label>
            <CopyButton text={output} />
          </div>
          <div className="code-output">{output}</div>
          <div style={{ marginTop: 10, fontSize: 11, color: '#374151' }}>
            {input.length} → {output.length} characters
            {mode === 'encode' && (
              <span style={{ marginLeft: 12 }}>
                (~{Math.round((output.length / input.length) * 100 - 100)}% size increase)
              </span>
            )}
          </div>
        </Card>
      )}
    </div>
  )
}
