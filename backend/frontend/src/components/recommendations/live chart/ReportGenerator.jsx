import React, { useState } from 'react'
import { FileText, Download, Copy, CheckCheck } from 'lucide-react'
import { api } from './reports/data/api'

const INCIDENT_TYPES = ['Fire', 'Medical Emergency', 'Traffic Accident', 'Flooding', 'Power Outage', 'Security Threat', 'Chemical Spill']
const ZONES = ['Downtown (Zone 1)', 'Residential North (Zone 2)', 'Industrial West (Zone 3)', 'Medical District (Zone 4)', 'Port Area (Zone 5)', 'Suburban East (Zone 6)']
const ACTIONS_LIST = ['Dispatched police units', 'Fire suppression activated', 'Medical triage deployed', 'Road closures enforced', 'Evacuation ordered', 'Hazmat team deployed', 'Media advisory issued', 'Command center activated', 'Mutual aid requested', 'Shelter-in-place issued']
const RESOURCES_LIST = ['3 Police Units', '2 Fire Engines', '1 Ambulance', 'SWAT Team', 'Hazmat Unit', 'Emergency Helicopter', '2 Paramedic Teams', 'Traffic Control Officers']

export default function ReportGenerator() {
  const [form, setForm] = useState({
    incident_id: `INC-${Math.floor(1000 + Math.random() * 9000)}`,
    incident_type: '',
    zone: '',
    severity: 'medium',
    start_time: new Date().toISOString().slice(0, 16),
    description: '',
    actions_taken: [],
    resources_deployed: [],
    outcome: '',
  })
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState(null)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const toggleList = (key, item) => set(key, form[key].includes(item) ? form[key].filter(x => x !== item) : [...form[key], item])

  const generate = async () => {
    if (!form.incident_type || !form.zone || !form.description) {
      setError('Please fill in type, zone, and description.')
      return
    }
    setLoading(true)
    setError(null)
    setReport(null)
    try {
      const data = await api.generateReport(form)
      setReport(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const copyReport = () => {
    if (!report) return
    navigator.clipboard.writeText(`INCIDENT REPORT ${report.report_id}\nGenerated: ${report.generated_at}\n\n${report.report}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const inputStyle = { width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '8px 10px', color: 'var(--text-primary)', fontSize: '12px', fontFamily: 'var(--font-sans)', outline: 'none' }
  const labelStyle = { fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }

  return (
    <div style={{ padding: '24px', display: 'flex', gap: '20px', height: '100%' }}>
      {/* Form */}
      <div style={{ width: '360px', display: 'flex', flexDirection: 'column', gap: '12px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '18px', overflowY: 'auto' }}>
        <div>
          <h2 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '3px' }}>Report Generator</h2>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>AI-generated formal incident reports</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label style={labelStyle}>Incident ID</label>
            <input value={form.incident_id} onChange={e => set('incident_id', e.target.value)} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Severity</label>
            <select value={form.severity} onChange={e => set('severity', e.target.value)} style={inputStyle}>
              {['low', 'medium', 'high', 'critical'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label style={labelStyle}>Incident Type</label>
          <select value={form.incident_type} onChange={e => set('incident_type', e.target.value)} style={inputStyle}>
            <option value="">Select…</option>
            {INCIDENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div>
          <label style={labelStyle}>Zone</label>
          <select value={form.zone} onChange={e => set('zone', e.target.value)} style={inputStyle}>
            <option value="">Select…</option>
            {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
          </select>
        </div>

        <div>
          <label style={labelStyle}>Start Time</label>
          <input type="datetime-local" value={form.start_time} onChange={e => set('start_time', e.target.value)} style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>Description</label>
          <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3} style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.5 }} placeholder="What happened, initial reports…" />
        </div>

        <div>
          <label style={labelStyle}>Actions Taken</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
            {ACTIONS_LIST.map(a => {
              const on = form.actions_taken.includes(a)
              return <button key={a} onClick={() => toggleList('actions_taken', a)} style={{ padding: '3px 8px', borderRadius: '4px', fontSize: '10px', border: `1px solid ${on ? 'var(--accent-cyan)' : 'var(--border)'}`, background: on ? 'var(--accent-cyan-glow)' : 'var(--bg-secondary)', color: on ? 'var(--accent-cyan)' : 'var(--text-muted)', cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>{a}</button>
            })}
          </div>
        </div>

        <div>
          <label style={labelStyle}>Resources Deployed</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
            {RESOURCES_LIST.map(r => {
              const on = form.resources_deployed.includes(r)
              return <button key={r} onClick={() => toggleList('resources_deployed', r)} style={{ padding: '3px 8px', borderRadius: '4px', fontSize: '10px', border: `1px solid ${on ? 'var(--accent-blue)' : 'var(--border)'}`, background: on ? 'var(--accent-blue-glow)' : 'var(--bg-secondary)', color: on ? 'var(--accent-blue)' : 'var(--text-muted)', cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>{r}</button>
            })}
          </div>
        </div>

        <div>
          <label style={labelStyle}>Outcome</label>
          <textarea value={form.outcome} onChange={e => set('outcome', e.target.value)} rows={2} style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.5 }} placeholder="How was it resolved, current status…" />
        </div>

        {error && <div style={{ padding: '8px 10px', background: 'var(--critical-glow)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-sm)', color: 'var(--critical)', fontSize: '11px' }}>{error}</div>}

        <button onClick={generate} disabled={loading} style={{
          padding: '10px', borderRadius: 'var(--radius-sm)', border: 'none',
          background: loading ? 'var(--bg-secondary)' : 'var(--accent-blue)',
          color: loading ? 'var(--text-muted)' : 'white', fontSize: '13px', fontWeight: 600,
          cursor: loading ? 'default' : 'pointer', fontFamily: 'var(--font-sans)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
        }}>
          <FileText size={14} />
          {loading ? 'Generating Report…' : 'Generate AI Report'}
        </button>
      </div>

      {/* Report output */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {!report && !loading && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-muted)', gap: '12px' }}>
            <FileText size={32} color="var(--border-bright)" />
            <span style={{ fontSize: '13px' }}>Fill in incident details to generate a formal report</span>
          </div>
        )}

        {loading && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', gap: '16px' }}>
            <div style={{ width: '40px', height: '40px', border: '3px solid var(--border)', borderTopColor: 'var(--accent-blue)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>AI is drafting your report…</span>
          </div>
        )}

        {report && (
          <div style={{ flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', animation: 'slideIn 0.3s ease', overflowY: 'auto' }}>
            {/* Report header */}
            <div style={{ borderBottom: '2px solid var(--border)', paddingBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', marginBottom: '4px' }}>
                    METRO CITY EMERGENCY MANAGEMENT
                  </div>
                  <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    INCIDENT REPORT
                  </h2>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px', fontFamily: 'var(--font-mono)' }}>
                    {report.report_id}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={copyReport} style={{
                    display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 12px',
                    background: copied ? 'var(--low-glow)' : 'var(--bg-secondary)',
                    border: `1px solid ${copied ? 'var(--low)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius-sm)', color: copied ? 'var(--low)' : 'var(--text-secondary)',
                    fontSize: '12px', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 500,
                  }}>
                    {copied ? <CheckCheck size={13} /> : <Copy size={13} />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
                {[
                  ['Type', form.incident_type],
                  ['Zone', form.zone],
                  ['Severity', form.severity],
                  ['Generated', new Date(report.generated_at).toLocaleString()],
                ].map(([k, v]) => (
                  <div key={k}>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{k}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-primary)', marginTop: '2px', fontWeight: 500 }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Report body */}
            <div style={{ fontSize: '14px', color: 'var(--text-primary)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
              {report.report}
            </div>

            {/* Footer */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                AI-Generated · CityGuard Platform · For official use
              </span>
              <span className="badge badge-low">COMPLETED</span>
            </div>
          </div>
        )}
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
