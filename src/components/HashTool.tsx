import { useState } from 'react'
import { Hash } from 'lucide-react'
import { ToolHeader, Card, Label, CopyButton } from './ui'

type Algorithm = 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512'
type Encoding = 'hex' | 'base64'

const ALGORITHMS: Algorithm[] = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']

async function hashText(text: string, algo: Algorithm, encoding: Encoding): Promise<string> {
  const enc = new TextEncoder()
  const buf = await crypto.subtle.digest(algo, enc.encode(text))
  const arr = new Uint8Array(buf)
  if (encoding === 'base64') {
    return btoa(String.fromCharCode(...arr))
  }
  return Array.from(arr, b => b.toString(16).padStart(2, '0')).join('')
}

async function hashFile(file: File, algo: Algorithm, encoding: Encoding): Promise<string> {
  const buf = await file.arrayBuffer()
  const hashBuf = await crypto.subtle.digest(algo, buf)
  const arr = new Uint8Array(hashBuf)
  if (encoding === 'base64') {
    return btoa(String.fromCharCode(...arr))
  }
  return Array.from(arr, b => b.toString(16).padStart(2, '0')).join('')
}

export default function HashTool() {
  const [input, setInput] = useState('')
  const [algo, setAlgo] = useState<Algorithm>('SHA-256')
  const [encoding, setEncoding] = useState<Encoding>('hex')
  const [hash, setHash] = useState('')
  const [loading, setLoading] = useState(false)
  const [verifyHash, setVerifyHash] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [fileName, setFileName] = useState('')

  const compute = async () => {
    if (!input.trim()) return
    setLoading(true)
    try {
      const result = await hashText(input, algo, encoding)
      setHash(result)
      setFileName('')
    } finally {
      setLoading(false)
    }
  }

  const handleFile = async (file: File) => {
    setLoading(true)
    setFileName(file.name)
    setInput('')
    try {
      const result = await hashFile(file, algo, encoding)
      setHash(result)
    } finally {
      setLoading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const matchStatus =
    verifyHash && hash
      ? verifyHash.trim().toLowerCase() === hash.toLowerCase()
        ? { label: 'Hashes match ✓', color: '#10b981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.2)' }
        : { label: 'Hashes do NOT match ✗', color: '#f43f5e', bg: 'rgba(244,63,94,0.1)', border: 'rgba(244,63,94,0.2)' }
      : null

  const outputBits = { 'SHA-1': 160, 'SHA-256': 256, 'SHA-384': 384, 'SHA-512': 512 }

  return (
    <div style={{ padding: '36px 40px', maxWidth: 700, margin: '0 auto' }} className="animate-fade-in-up">
      <ToolHeader
        icon={<Hash size={21} color="#10b981" />}
        title="Hash Generator"
        desc="Compute SHA-1, SHA-256, SHA-384, or SHA-512 hashes for text or files"
        accentColor="#10b981"
      />

      {/* Controls */}
      <Card style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
          <div style={{ flex: 1 }}>
            <Label>Algorithm</Label>
            <select
              className="ds-select"
              value={algo}
              onChange={e => setAlgo(e.target.value as Algorithm)}
              style={{ width: '100%' }}
            >
              {ALGORITHMS.map(a => (
                <option key={a} value={a}>{a} ({outputBits[a]}-bit)</option>
              ))}
            </select>
          </div>
          <div>
            <Label>Output encoding</Label>
            <select
              className="ds-select"
              value={encoding}
              onChange={e => setEncoding(e.target.value as Encoding)}
            >
              <option value="hex">Hexadecimal</option>
              <option value="base64">Base64</option>
            </select>
          </div>
        </div>

        <Label>Input text</Label>
        <textarea
          className="ds-textarea"
          placeholder="Enter text to hash..."
          value={input}
          onChange={e => { setInput(e.target.value); setFileName('') }}
          style={{ minHeight: 100, marginBottom: 12 }}
        />

        <button className="ds-btn-primary" onClick={compute} disabled={!input.trim() || loading}
          style={{ opacity: (!input.trim() || loading) ? 0.5 : 1, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Hash size={14} />
          {loading ? 'Computing…' : `Compute ${algo} Hash`}
        </button>
      </Card>

      {/* File drop zone */}
      <Card style={{ marginBottom: 14 }}>
        <Label>Hash a file</Label>
        <div
          onDrop={handleDrop}
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => {
            const inp = document.createElement('input')
            inp.type = 'file'
            inp.onchange = e => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) handleFile(f) }
            inp.click()
          }}
          style={{
            border: `2px dashed ${dragOver ? '#10b981' : 'rgba(255,255,255,0.1)'}`,
            borderRadius: 12,
            padding: '24px',
            textAlign: 'center',
            cursor: 'pointer',
            background: dragOver ? 'rgba(16,185,129,0.05)' : 'transparent',
            transition: 'all 0.2s',
          }}
        >
          <Hash size={24} color={dragOver ? '#10b981' : '#374151'} style={{ margin: '0 auto 8px', display: 'block' }} />
          <div style={{ fontSize: 13, color: '#4b5563' }}>
            {fileName ? (
              <span style={{ color: '#10b981' }}>File: {fileName}</span>
            ) : (
              <>Drop a file here or <span style={{ color: '#a855f7' }}>click to browse</span></>
            )}
          </div>
        </div>
      </Card>

      {/* Output */}
      {hash && (
        <Card style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Label>{algo} Hash</Label>
            <CopyButton text={hash} />
          </div>
          <div className="code-output" style={{ fontSize: 11, letterSpacing: '0.3px' }}>{hash}</div>
          <div style={{ marginTop: 10, display: 'flex', gap: 16, fontSize: 11, color: '#374151' }}>
            <span>Length: <strong style={{ color: '#64748b' }}>{hash.length} chars</strong></span>
            <span>Bits: <strong style={{ color: '#64748b' }}>{outputBits[algo]}</strong></span>
          </div>
        </Card>
      )}

      {/* Verify */}
      {hash && (
        <Card>
          <Label>Verify hash (paste to compare)</Label>
          <input
            className="ds-input"
            placeholder="Paste a hash to verify against the computed result…"
            value={verifyHash}
            onChange={e => setVerifyHash(e.target.value)}
          />
          {matchStatus && (
            <div
              style={{
                marginTop: 12,
                padding: '10px 14px',
                background: matchStatus.bg,
                border: `1px solid ${matchStatus.border}`,
                borderRadius: 9,
                fontSize: 13,
                fontWeight: 600,
                color: matchStatus.color,
              }}
            >
              {matchStatus.label}
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
