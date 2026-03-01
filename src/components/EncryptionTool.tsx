import { useState } from 'react'
import { Lock, Unlock, Eye, EyeOff, AlertTriangle, Info } from 'lucide-react'
import { ToolHeader, Card, Label, CopyButton } from './ui'

async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder()
  const km = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as unknown as BufferSource, iterations: 100000, hash: 'SHA-256' },
    km,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

async function encrypt(plaintext: string, password: string): Promise<string> {
  const enc = new TextEncoder()
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv   = crypto.getRandomValues(new Uint8Array(12))
  const key  = await deriveKey(password, salt)

  const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plaintext))

  const out = new Uint8Array(16 + 12 + cipherBuf.byteLength)
  out.set(salt, 0)
  out.set(iv, 16)
  out.set(new Uint8Array(cipherBuf), 28)
  return btoa(String.fromCharCode(...out))
}

async function decrypt(encoded: string, password: string): Promise<string> {
  const data = Uint8Array.from(atob(encoded), c => c.charCodeAt(0))
  if (data.length < 29) throw new Error('Invalid ciphertext')

  const salt       = data.slice(0, 16)
  const iv         = data.slice(16, 28)
  const ciphertext = data.slice(28)
  const key        = await deriveKey(password, salt)

  const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext)
  return new TextDecoder().decode(plainBuf)
}

export default function EncryptionTool() {
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt')
  const [input, setInput] = useState('')
  const [password, setPassword] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)

  const run = async () => {
    if (!input.trim() || !password) return
    setLoading(true)
    setError('')
    setOutput('')
    try {
      if (mode === 'encrypt') {
        setOutput(await encrypt(input, password))
      } else {
        setOutput(await decrypt(input.trim(), password))
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Operation failed'
      setError(mode === 'decrypt' ? 'Decryption failed — wrong password or corrupted data' : msg)
    } finally {
      setLoading(false)
    }
  }

  const swap = () => {
    setMode(m => m === 'encrypt' ? 'decrypt' : 'encrypt')
    setInput(output)
    setOutput('')
    setError('')
  }

  return (
    <div style={{ padding: '36px 40px', maxWidth: 680, margin: '0 auto' }} className="animate-fade-in-up">
      <ToolHeader
        icon={<Lock size={21} color="#a855f7" />}
        title="AES-256 Encryption"
        desc="Encrypt and decrypt data using AES-256-GCM with PBKDF2 key derivation — runs locally"
        accentColor="#a855f7"
      />

      {/* Algorithm info banner */}
      <div
        style={{
          display: 'flex',
          gap: 10,
          padding: '10px 14px',
          background: 'rgba(168,85,247,0.08)',
          border: '1px solid rgba(168,85,247,0.2)',
          borderRadius: 11,
          marginBottom: 16,
          fontSize: 12,
          color: '#94a3b8',
          alignItems: 'flex-start',
        }}
      >
        <Info size={14} color="#a855f7" style={{ flexShrink: 0, marginTop: 1 }} />
        <div>
          <strong style={{ color: '#c084fc' }}>AES-256-GCM</strong> with random salt + IV per operation.
          Key derived via <strong style={{ color: '#c084fc' }}>PBKDF2</strong> (100,000 iterations, SHA-256).
          Output is Base64-encoded <code style={{ fontSize: 11, background: 'rgba(255,255,255,0.06)', padding: '1px 4px', borderRadius: 3 }}>salt(16) + iv(12) + ciphertext</code>.
        </div>
      </div>

      {/* Mode tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        {(['encrypt', 'decrypt'] as const).map(m => (
          <button
            key={m}
            onClick={() => { setMode(m); setOutput(''); setError('') }}
            style={{
              padding: '8px 20px',
              borderRadius: 9,
              border: '1px solid',
              borderColor: mode === m ? '#a855f7' : 'rgba(255,255,255,0.1)',
              background: mode === m ? 'rgba(168,85,247,0.15)' : 'transparent',
              color: mode === m ? '#c084fc' : '#64748b',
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
            {m === 'encrypt' ? <Lock size={13} /> : <Unlock size={13} />}
            {m === 'encrypt' ? 'Encrypt' : 'Decrypt'}
          </button>
        ))}
      </div>

      <Card style={{ marginBottom: 14 }}>
        <Label>{mode === 'encrypt' ? 'Plaintext' : 'Ciphertext (Base64)'}</Label>
        <textarea
          className="ds-textarea"
          placeholder={
            mode === 'encrypt'
              ? 'Enter text to encrypt…'
              : 'Paste Base64 ciphertext to decrypt…'
          }
          value={input}
          onChange={e => { setInput(e.target.value); setOutput(''); setError('') }}
          style={{ minHeight: 120, marginBottom: 14 }}
        />

        <Label>Password / Passphrase</Label>
        <div style={{ position: 'relative', marginBottom: 16 }}>
          <input
            type={showPw ? 'text' : 'password'}
            className="ds-input"
            placeholder="Enter a strong passphrase…"
            value={password}
            onChange={e => setPassword(e.target.value)}
            style={{ paddingRight: 44 }}
            autoComplete="new-password"
          />
          <button
            onClick={() => setShowPw(s => !s)}
            style={{
              position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
              background: 'none', border: 'none', cursor: 'pointer', color: '#4b5563', padding: 4, display: 'flex',
            }}
          >
            {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="ds-btn-primary"
            onClick={run}
            disabled={!input.trim() || !password || loading}
            style={{ opacity: (!input.trim() || !password || loading) ? 0.5 : 1, display: 'flex', alignItems: 'center', gap: 8 }}
          >
            {mode === 'encrypt' ? <Lock size={14} /> : <Unlock size={14} />}
            {loading ? 'Processing…' : mode === 'encrypt' ? 'Encrypt' : 'Decrypt'}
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
          <div style={{ display: 'flex', gap: 8, color: '#f43f5e', fontSize: 13, alignItems: 'flex-start' }}>
            <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            {error}
          </div>
        </Card>
      )}

      {output && (
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Label>{mode === 'encrypt' ? 'Encrypted output (Base64)' : 'Decrypted plaintext'}</Label>
            <CopyButton text={output} />
          </div>
          <div className="code-output" style={{ color: mode === 'encrypt' ? '#a855f7' : '#22d3ee', fontSize: 12 }}>
            {output}
          </div>
          {mode === 'encrypt' && (
            <div style={{ marginTop: 10, fontSize: 12, color: '#374151', display: 'flex', alignItems: 'center', gap: 6 }}>
              <AlertTriangle size={11} color="#f59e0b" />
              Keep your passphrase safe — without it the data cannot be recovered.
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
