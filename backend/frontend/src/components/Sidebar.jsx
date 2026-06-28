import React from 'react'
import { Activity, BarChart3, Bot, FileText, Map, Radar, Siren } from 'lucide-react'

const items = [
  ['dashboard', BarChart3, 'Dashboard'],
  ['map', Map, 'Map'],
  ['chat', Bot, 'AI Chat'],
  ['incidents', Siren, 'Incidents'],
  ['anomalies', Radar, 'Anomalies'],
  ['reports', FileText, 'Reports'],
]

export default function Sidebar({ activeTab, setActiveTab, criticalCount }) {
  return (
    <aside style={{ width: '230px', background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)', padding: '18px 12px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0 8px' }}>
        <Activity size={22} color="var(--accent-cyan)" />
        <div>
          <div style={{ fontWeight: 800, fontSize: '16px' }}>CityGuard AI</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>{criticalCount} critical zones</div>
        </div>
      </div>
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {items.map(([id, Icon, label]) => {
          const active = activeTab === id
          return (
            <button key={id} onClick={() => setActiveTab(id)} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid transparent', background: active ? 'var(--accent-cyan-glow)' : 'transparent', color: active ? 'var(--accent-cyan)' : 'var(--text-secondary)', cursor: 'pointer', textAlign: 'left' }}>
              <Icon size={16} />
              <span style={{ fontSize: '13px', fontWeight: 600 }}>{label}</span>
            </button>
          )
        })}
      </nav>
    </aside>
  )
}
