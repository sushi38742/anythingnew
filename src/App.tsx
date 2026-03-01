import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import PasswordAnalyzer from './components/PasswordAnalyzer'
import PasswordGenerator from './components/PasswordGenerator'
import HashTool from './components/HashTool'
import EncryptionTool from './components/EncryptionTool'
import DataScanner from './components/DataScanner'
import JWTDecoder from './components/JWTDecoder'
import Base64Tool from './components/Base64Tool'
import Checklist from './components/Checklist'

export type ToolId =
  | 'dashboard'
  | 'password-analyzer'
  | 'password-generator'
  | 'hash-tool'
  | 'encryption'
  | 'data-scanner'
  | 'jwt-decoder'
  | 'base64'
  | 'checklist'

export default function App() {
  const [activeTool, setActiveTool] = useState<ToolId>('dashboard')
  const [checklistProgress, setChecklistProgress] = useState(0)

  const renderTool = () => {
    switch (activeTool) {
      case 'dashboard':         return <Dashboard onNavigate={setActiveTool} progress={checklistProgress} />
      case 'password-analyzer': return <PasswordAnalyzer />
      case 'password-generator':return <PasswordGenerator />
      case 'hash-tool':         return <HashTool />
      case 'encryption':        return <EncryptionTool />
      case 'data-scanner':      return <DataScanner />
      case 'jwt-decoder':       return <JWTDecoder />
      case 'base64':            return <Base64Tool />
      case 'checklist':         return <Checklist onProgressChange={setChecklistProgress} />
      default:                  return <Dashboard onNavigate={setActiveTool} progress={checklistProgress} />
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar activeTool={activeTool} onToolSelect={setActiveTool} />
      <main
        style={{
          flex: 1,
          overflow: 'auto',
          background: 'radial-gradient(ellipse at 20% 20%, rgba(124,58,237,0.06) 0%, transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(34,211,238,0.04) 0%, transparent 60%), #07070e',
        }}
      >
        {renderTool()}
      </main>
    </div>
  )
}
