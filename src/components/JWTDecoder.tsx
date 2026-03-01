import { useState } from 'react'
import { FileCode, AlertTriangle, CheckCircle, Clock, Info } from 'lucide-react'
import { ToolHeader, Card, Label, CopyButton } from './ui'

interface JWTResult {
  header: Record<string, unknown>
  payload: Record<string, unknown>
  signature: string
  isExpired: boolean
  expiresInSecs: number | null
  issuedAt: number | null
  algorithm: string
  warnings: string[]
}

function decodeJWT(token: string): JWTResult {
  const parts = token.trim().split('.')
  if (parts.length !== 3) throw new Error('Invalid JWT: expected 3 dot-separated parts')

  const decodeSegment = (seg: string): Record<string, unknown> => {
    const padded = seg + '==='.slice((seg.length + 3) % 4)
    const json = atob(padded.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(json)
  }

  const header = decodeSegment(parts[0])
  const payload = decodeSegment(parts[1])
  const signature = parts[2]
  const algorithm = (header.alg as string) || 'unknown'

  const now = Math.floor(Date.now() / 1000)
  const exp = typeof payload.exp === 'number' ? payload.exp : null
  const iat = typeof payload.iat === 'number' ? payload.iat : null

  const isExpired = exp !== null && exp < now
  const expiresInSecs = exp !== null ? exp - now : null

  const warnings: string[] = []
  if (algorithm.startsWith('HS')) warnings.push('HS* algorithms use a shared secret — consider RS256/ES256 for public APIs')
  if (algorithm === 'none' || algorithm === 'None') warnings.push('Algorithm "none" — signature is not verified!')
  if (!exp) warnings.push('No expiration (exp) claim — token never expires')
  if (!payload.iss) warnings.push('Missing issuer (iss) claim')
  if (!payload.sub) warnings.push('Missing subject (sub) claim')

  return { header, payload, signature, isExpired, expiresInSecs, issuedAt: iat, algorithm, warnings }
}

function formatTime(ts: number): string {
  return new Date(ts * 1000).toLocaleString()
}

function formatRemaining(secs: number): string {
  if (secs <= 0) return 'Expired'
  if (secs < 60)    return `${secs}s`
  if (secs < 3600)  return `${Math.floor(secs / 60)}m ${secs % 60}s`
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ${Math.floor((secs % 3600) / 60)}m`
  return `${Math.floor(secs / 86400)}d ${Math.floor((secs % 86400) / 3600)}h`
}

export default function JWTDecoder() {
  const [token, setToken] = useState('')
  const [result, setResult] = useState<JWTResult | null>(null)
  const [error, setError] = useState('')

  const decode = () => {
    setError('')
    setResult(null)
    try {
      setResult(decodeJWT(token))
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Decoding failed')
    }
  }

  return (
    <div style={{ padding: '36px 40px', maxWidth: 720, margin: '0 auto' }} className="animate-fade-in-up">
      <ToolHeader
        icon={<FileCode size={21} color="#f59e0b" />}
        title="JWT Decoder"
        desc="Decode, inspect, and analyze JSON Web Tokens — all processing is local"
        accentColor="#f59e0b"
      />

      <Card style={{ marginBottom: 14 }}>
        <Label>JWT Token</Label>
        <textarea
          className="ds-textarea"
          placeholder="Paste your JWT token here (eyJ…)"
          value={token}
          onChange={e => { setToken(e.target.value); setResult(null); setError('') }}
          style={{ minHeight: 90, fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}
        />
        <button
          className="ds-btn-primary"
          onClick={decode}
          disabled={!token.trim()}
          style={{ marginTop: 12, opacity: token.trim() ? 1 : 0.5 }}
        >
          Decode JWT
        </button>
      </Card>

      {error && (
        <Card style={{ borderColor: 'rgba(244,63,94,0.25)', marginBottom: 14 }}>
          <div style={{ display: 'flex', gap: 8, color: '#f43f5e', fontSize: 13 }}>
            <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            {error}
          </div>
        </Card>
      )}

      {result && (
        <>
          {/* Status bar */}
          <div
            style={{
              padding: '12px 18px',
              borderRadius: 12,
              marginBottom: 14,
              background: result.isExpired ? 'rgba(244,63,94,0.1)' : 'rgba(16,185,129,0.1)',
              border: `1px solid ${result.isExpired ? 'rgba(244,63,94,0.25)' : 'rgba(16,185,129,0.25)'}`,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            {result.isExpired
              ? <AlertTriangle size={16} color="#f43f5e" />
              : <CheckCircle  size={16} color="#10b981" />
            }
            <span style={{ fontSize: 13, fontWeight: 600, color: result.isExpired ? '#f43f5e' : '#10b981' }}>
              {result.isExpired ? 'Token is EXPIRED' : 'Token is valid (not expired)'}
            </span>
            {result.expiresInSecs !== null && !result.isExpired && (
              <span style={{ fontSize: 12, color: '#64748b', marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Clock size={12} />
                Expires in {formatRemaining(result.expiresInSecs)}
              </span>
            )}
            <span style={{ fontSize: 12, color: '#64748b', marginLeft: 'auto' }}>
              Alg: <strong style={{ color: '#f59e0b' }}>{result.algorithm}</strong>
            </span>
          </div>

          {/* Claims quick view */}
          {(result.payload.iss || result.payload.sub || result.payload.aud || result.issuedAt || result.expiresInSecs !== null) && (
            <Card style={{ marginBottom: 14 }}>
              <Label>Claims Summary</Label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[
                  { k: 'iss', label: 'Issuer',    val: result.payload.iss },
                  { k: 'sub', label: 'Subject',   val: result.payload.sub },
                  { k: 'aud', label: 'Audience',  val: result.payload.aud },
                  { k: 'jti', label: 'JWT ID',    val: result.payload.jti },
                  result.issuedAt ? { k: 'iat', label: 'Issued At',  val: formatTime(result.issuedAt) } : null,
                  result.expiresInSecs !== null ? { k: 'exp', label: 'Expires At', val: result.payload.exp ? formatTime(result.payload.exp as number) : null } : null,
                ].filter(Boolean).map((item) => {
                  if (!item || !item.val) return null
                  return (
                    <div key={item.k} style={{ fontSize: 12 }}>
                      <span style={{ color: '#374151', fontWeight: 600, marginRight: 6 }}>{item.label}:</span>
                      <span style={{ color: '#94a3b8', fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>
                        {String(item.val)}
                      </span>
                    </div>
                  )
                })}
              </div>
            </Card>
          )}

          {/* Header */}
          <Card style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Label>Header</Label>
              <CopyButton text={JSON.stringify(result.header, null, 2)} label="Copy JSON" />
            </div>
            <pre className="code-output" style={{ fontSize: 12, color: '#a78bfa', margin: 0 }}>
              {JSON.stringify(result.header, null, 2)}
            </pre>
          </Card>

          {/* Payload */}
          <Card style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Label>Payload</Label>
              <CopyButton text={JSON.stringify(result.payload, null, 2)} label="Copy JSON" />
            </div>
            <pre className="code-output" style={{ fontSize: 12, color: '#22d3ee', margin: 0 }}>
              {JSON.stringify(result.payload, null, 2)}
            </pre>
          </Card>

          {/* Signature */}
          <Card style={{ marginBottom: 14 }}>
            <Label>Signature (Base64URL)</Label>
            <div className="code-output" style={{ color: '#10b981', fontSize: 11 }}>
              {result.signature}
            </div>
            <div style={{ marginTop: 10, fontSize: 12, color: '#374151', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Info size={12} />
              Signature verification requires the secret/public key and is not performed here.
            </div>
          </Card>

          {/* Warnings */}
          {result.warnings.length > 0 && (
            <Card style={{ borderColor: 'rgba(245,158,11,0.25)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <AlertTriangle size={15} color="#f59e0b" />
                <span style={{ fontSize: 13, fontWeight: 600, color: '#f59e0b' }}>Security Warnings</span>
              </div>
              {result.warnings.map((w, i) => (
                <div
                  key={i}
                  style={{
                    fontSize: 13,
                    color: '#94a3b8',
                    padding: '6px 0',
                    borderBottom: i < result.warnings.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                    paddingLeft: 10,
                    borderLeft: '2px solid rgba(245,158,11,0.4)',
                    marginBottom: 4,
                  }}
                >
                  {w}
                </div>
              ))}
            </Card>
          )}
        </>
      )}
    </div>
  )
}
