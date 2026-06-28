import React, { useState } from 'react'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import Dashboard from './components/Dashboard'
import IncidentMap from './components/IncidentMap'
import AIChat from './components/AIChat'
import IncidentAnalyzer from './components/IncidentAnalyzer'
import AnomalyLab from './components/AnomalyLab'
import ReportGenerator from './components/ReportGenerator'
import { useCityStatus } from './hooks/useCityStatus'

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const { data, loading, error, refresh, lastUpdated } = useCityStatus(30000)

  const criticalCount = data?.critical_incidents ?? 0

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard data={data} loading={loading} />
      case 'map':       return <IncidentMap data={data} loading={loading} onRefresh={refresh} />
      case 'chat':      return <AIChat cityData={data} />
      case 'incidents': return <IncidentAnalyzer />
      case 'anomalies': return <AnomalyLab />
      case 'reports':   return <ReportGenerator />
      default:          return <Dashboard data={data} loading={loading} />
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} criticalCount={criticalCount} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <TopBar lastUpdated={lastUpdated} onRefresh={refresh} loading={loading} />
        {error && (
          <div style={{
            padding: '8px 20px', background: 'var(--critical-glow)',
            borderBottom: '1px solid rgba(239,68,68,0.3)',
            fontSize: '12px', color: 'var(--critical)',
          }}>
            ⚠️ API Error: {error} — Make sure the backend is running: <code style={{ fontFamily: 'var(--font-mono)', marginLeft: '4px' }}>cd backend && uvicorn main:app --reload</code>
          </div>
        )}
        <main style={{ flex: 1, overflowY: 'auto' }}>
          {renderContent()}
        </main>
      </div>
    </div>
  )
}