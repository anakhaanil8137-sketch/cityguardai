import React from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  RadioTower,
  ShieldCheck,
  Sparkles,
  Truck,
  Zap,
} from 'lucide-react'

const statusRank = { low: 1, medium: 2, high: 3, critical: 4 }
const statusText = {
  low: 'Stable',
  medium: 'Watch',
  high: 'Elevated',
  critical: 'Critical',
}

function Stat({ icon: Icon, label, value, hint, tone = 'cyan' }) {
  return (
    <article className={`dashboard-stat stat-${tone}`}>
      <div className="dashboard-stat-top">
        <span>{label}</span>
        <Icon size={18} />
      </div>
      <strong>{value}</strong>
      <small>{hint}</small>
    </article>
  )
}

function ZoneCard({ zone }) {
  const score = Math.min(100, 18 + (statusRank[zone.status] || 1) * 18 + zone.incidents * 5)
  return (
    <article className="zone-card">
      <div className="zone-card-head">
        <div>
          <h3>{zone.name}</h3>
          <p>{zone.response_units} response units assigned</p>
        </div>
        <span className={`status-pill status-${zone.status}`}>{statusText[zone.status] || zone.status}</span>
      </div>
      <div className="zone-metrics">
        <span>{zone.incidents} incidents</span>
        <span>{score}% load</span>
      </div>
      <div className="zone-load">
        <span style={{ width: `${score}%` }} />
      </div>
    </article>
  )
}

export default function Dashboard({ data, loading }) {
  const zones = data?.zones || []
  const sortedZones = [...zones].sort((a, b) => {
    const statusDiff = (statusRank[b.status] || 0) - (statusRank[a.status] || 0)
    return statusDiff || b.incidents - a.incidents
  })
  const topZone = sortedZones[0]
  const activeIncidents = data?.active_incidents ?? 0
  const availableUnits = data?.available_units ?? 0
  const readiness = Math.max(0, Math.min(100, Math.round((availableUnits / Math.max(availableUnits + activeIncidents, 1)) * 100)))

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div>
          <div className="dashboard-eyebrow">
            <Sparkles size={14} />
            Gemini-assisted city operations
          </div>
          <h1>Live Emergency Command Dashboard</h1>
          <p>
            Unified incident output, zone pressure, and field readiness for fast operational decisions.
          </p>
        </div>
        <div className="hero-status">
          <span>Overall posture</span>
          <strong>{loading ? 'Syncing' : data?.overall_status || 'Normal'}</strong>
          <small>{data?.city || 'Metro City'} control room</small>
        </div>
      </section>

      <section className="dashboard-stats">
        <Stat
          icon={AlertTriangle}
          label="Active Incidents"
          value={loading ? '...' : activeIncidents}
          hint={topZone ? `${topZone.name} needs the most attention` : 'Awaiting city feed'}
          tone="orange"
        />
        <Stat
          icon={ShieldCheck}
          label="Critical Zones"
          value={loading ? '...' : data?.critical_incidents ?? 0}
          hint="Escalation queue"
          tone="red"
        />
        <Stat
          icon={Truck}
          label="Available Units"
          value={loading ? '...' : availableUnits}
          hint={`${readiness}% response readiness`}
          tone="cyan"
        />
        <Stat
          icon={RadioTower}
          label="Signal Health"
          value={loading ? '...' : 'Online'}
          hint="Backend and dashboard feed active"
          tone="green"
        />
      </section>

      <section className="dashboard-grid">
        <div className="panel zone-panel">
          <div className="panel-heading">
            <div>
              <span>Zone output</span>
              <h2>Priority Map</h2>
            </div>
            <div className="panel-chip">{zones.length} zones monitored</div>
          </div>
          <div className="zone-list">
            {sortedZones.map(zone => <ZoneCard key={zone.name} zone={zone} />)}
          </div>
        </div>

        <aside className="panel command-panel">
          <div className="panel-heading">
            <div>
              <span>Operations</span>
              <h2>Command Output</h2>
            </div>
            <Zap size={18} color="var(--accent-cyan)" />
          </div>

          <div className="readiness-card">
            <div>
              <span>Field readiness</span>
              <strong>{readiness}%</strong>
            </div>
            <div className="readiness-ring" style={{ '--readiness': `${readiness}%` }}>
              <span>{readiness}</span>
            </div>
          </div>

          <div className="alert-stack">
            {(data?.alerts || []).map((alert, index) => (
              <div className="alert-card" key={alert}>
                <div className="alert-icon">{index === 0 ? <AlertTriangle size={15} /> : <CheckCircle2 size={15} />}</div>
                <p>{alert}</p>
              </div>
            ))}
          </div>

          <div className="timeline-card">
            <Clock3 size={16} />
            <div>
              <strong>Next refresh window</strong>
              <span>City telemetry refreshes every 30 seconds.</span>
            </div>
          </div>
        </aside>
      </section>
    </div>
  )
}
