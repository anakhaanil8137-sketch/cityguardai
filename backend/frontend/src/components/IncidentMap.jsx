import React from 'react'
import { MapPin } from 'lucide-react'

export default function IncidentMap({ data, loading, onRefresh }) {
  const zones = data?.zones || []
  return (
    <div style={{ padding: '24px', height: '100%', display: 'grid', gridTemplateColumns: '1fr 320px', gap: '18px' }}>
      <div style={{ position: 'relative', minHeight: '520px', background: 'linear-gradient(135deg, #15232d, #101418 60%)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
        {zones.map((zone, index) => (
          <div key={zone.name} style={{ position: 'absolute', left: `${18 + (index % 3) * 27}%`, top: `${18 + Math.floor(index / 3) * 34}%`, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={24} color={`var(--${zone.status})`} />
            <span style={{ background: 'rgba(16,20,24,0.82)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '5px 8px', fontSize: '12px' }}>{zone.name}</span>
          </div>
        ))}
      </div>
      <aside style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '18px', overflowY: 'auto' }}>
        <h2 style={{ margin: '0 0 14px', fontSize: '15px' }}>Field Units</h2>
        {loading && <div style={{ color: 'var(--text-muted)' }}>Loading map data...</div>}
        {zones.map(zone => (
          <div key={zone.name} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
              <strong style={{ fontSize: '13px' }}>{zone.name}</strong>
              <span style={{ color: `var(--${zone.status})`, fontSize: '12px' }}>{zone.status}</span>
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{zone.response_units} units assigned</div>
          </div>
        ))}
        <button onClick={onRefresh} style={{ marginTop: '16px', width: '100%', padding: '9px', border: 'none', borderRadius: 'var(--radius-sm)', background: 'var(--accent-blue)', color: 'white', cursor: 'pointer', fontWeight: 700 }}>Refresh Map</button>
      </aside>
    </div>
  )
}
