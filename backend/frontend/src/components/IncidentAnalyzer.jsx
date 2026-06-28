import React, { useState } from 'react'
import { AlertTriangle, ClipboardCheck } from 'lucide-react'
import { api } from './recommendations/live chart/reports/data/api'

export default function IncidentAnalyzer() {
  const [form, setForm] = useState({ incident_type: 'Fire', location: 'Downtown', severity: 'high', description: '' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const set = (key, value) => setForm(current => ({ ...current, [key]: value }))
  const analyze = async () => {
    if (!form.description.trim()) {
      setResult({ analysis: 'Add an incident description before analysis.' })
      return
    }
    setLoading(true)
    try {
      setResult(await api.analyzeIncident(form))
    } catch (err) {
      setResult({ analysis: `Error: ${err.message}` })
    } finally {
      setLoading(false)
    }
  }

  const control = { width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', padding: '9px 10px', outline: 'none' }

  return (
    <div style={{ padding: '24px', display: 'grid', gridTemplateColumns: '380px 1fr', gap: '18px', height: '100%' }}>
      <section style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <h1 style={{ fontSize: '17px', margin: 0, display: 'flex', alignItems: 'center', gap: '9px' }}><AlertTriangle size={18} color="var(--high)" />Incident Analyzer</h1>
        <select value={form.incident_type} onChange={e => set('incident_type', e.target.value)} style={control}>
          {['Fire', 'Medical Emergency', 'Traffic Accident', 'Flooding', 'Power Outage', 'Security Threat', 'Chemical Spill'].map(item => <option key={item}>{item}</option>)}
        </select>
        <input value={form.location} onChange={e => set('location', e.target.value)} style={control} placeholder="Location" />
        <select value={form.severity} onChange={e => set('severity', e.target.value)} style={control}>
          {['low', 'medium', 'high', 'critical'].map(item => <option key={item}>{item}</option>)}
        </select>
        <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={7} style={{ ...control, resize: 'vertical', lineHeight: 1.5 }} placeholder="Describe the incident, visible hazards, public impact, and any current response." />
        <button onClick={analyze} disabled={loading} style={{ padding: '10px', border: 'none', borderRadius: 'var(--radius-sm)', background: 'var(--accent-blue)', color: 'white', cursor: loading ? 'default' : 'pointer', fontWeight: 700 }}>{loading ? 'Analyzing...' : 'Analyze with Gemini'}</button>
      </section>
      <section style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '22px' }}>
        <h2 style={{ fontSize: '15px', marginTop: 0, display: 'flex', alignItems: 'center', gap: '8px' }}><ClipboardCheck size={17} color="var(--accent-cyan)" />Response Guidance</h2>
        <div style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
          {result?.analysis || 'Analysis output will appear here.'}
        </div>
      </section>
    </div>
  )
}
