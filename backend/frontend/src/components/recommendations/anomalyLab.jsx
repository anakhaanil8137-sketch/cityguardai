import React, { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { Activity, TrendingUp, AlertTriangle } from 'lucide-react'
import { api } from './live chart/reports/data/api'

const METRICS = {
  'Air Quality Index': { base: 80, variance: 40, unit: 'AQI', threshold: 150 },
  'Traffic Density':   { base: 60, variance: 35, unit: '%',   threshold: 85 },
  'Power Load':        { base: 70, variance: 25, unit: 'MW',  threshold: 90 },
  'Noise Level':       { base: 55, variance: 30, unit: 'dB',  threshold: 80 },
  'Water Pressure':    { base: 45, variance: 15, unit: 'PSI', threshold: 60 },
  '911 Call Volume':   { base: 8,  variance: 12, unit: '/hr', threshold: 20 },
}

const ZONES = ['Downtown (Zone 1)', 'Residential North (Zone 2)', 'Industrial West (Zone 3)', 'Medical District (Zone 4)', 'Port Area (Zone 5)', 'Suburban East (Zone 6)']

function generateData(metric, anomaly = false) {
  const cfg = METRICS[metric]
  const timestamps = []
  const values = []
  const now = new Date()
  for (let i = 23; i >= 0; i--) {
    const t = new Date(now - i * 3600000)
    timestamps.push(t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    let v = cfg.base + (Math.random() - 0.5) * cfg.variance
    if (anomaly && i <= 3) v = cfg.base + cfg.variance * (1.5 + Math.random())
    values.push(parseFloat(v.toFixed(1)))
  }
  return { timestamps, values }
}

const ALERT_COLORS = { none: 'var(--low)', low: 'var(--low)', medium: 'var(--medium)', high: 'var(--high)', critical: 'var(--critical)' }

export default function AnomalyLab() {
  const [zone, setZone] = useState(ZONES[0])
  const [metric, setMetric] = useState('Air Quality Index')
  const [injectAnomaly, setInjectAnomaly] = useState(false)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const { timestamps, values } = generateData(metric, injectAnomaly)
  const chartData = timestamps.map((t, i) => ({ time: t, value: values[i] }))

  const run = async () => {
    setLoading(true)
    setResult(null)
    try {
      const data = await api.detectAnomalies({ zone, metric_type: metric, values, timestamps })
      setResult(data)
    } catch (e) {
      setResult({ error: e.message })
    } finally {
      setLoading(false)
    }
  }

  const cfg = METRICS[metric]
  const alertColor = result ? ALERT_COLORS[result.alert_level] || 'var(--text-muted)' : null

  return (
    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', height: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Activity size={22} color="var(--accent-cyan)" />
        <div>
          <h1 style={{ fontSize: '18px', fontWeight: 700 }}>Anomaly Detection Lab</h1>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>AI pattern recognition on sensor data streams</p>
        </div>
      </div>

      {/* Controls */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px',
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)', padding: '16px',
      }}>
        <div>
          <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.06em', display: 'block', marginBottom: '6px' }}>ZONE</label>
          <select value={zone} onChange={e => setZone(e.target.value)} style={{
            width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)', padding: '8px 10px', color: 'var(--text-primary)',
            fontSize: '12px', fontFamily: 'var(--font-sans)', outline: 'none',
          }}>
            {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
          </select>
        </div>
        <div>
          <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.06em', display: 'block', marginBottom: '6px' }}>METRIC</label>
          <select value={metric} onChange={e => setMetric(e.target.value)} style={{
            width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)', padding: '8px 10px', color: 'var(--text-primary)',
            fontSize: '12px', fontFamily: 'var(--font-sans)', outline: 'none',
          }}>
            {Object.keys(METRICS).map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.06em', display: 'block', marginBottom: '6px' }}>SIMULATE ANOMALY</label>
          <button onClick={() => setInjectAnomaly(a => !a)} style={{
            padding: '8px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
            background: injectAnomaly ? 'var(--critical-glow)' : 'var(--bg-secondary)',
            border: `1px solid ${injectAnomaly ? 'var(--critical)' : 'var(--border)'}`,
            color: injectAnomaly ? 'var(--critical)' : 'var(--text-secondary)',
            fontSize: '12px', fontFamily: 'var(--font-sans)', fontWeight: 600,
          }}>
            {injectAnomaly ? '🔴 Anomaly ON' : '⚪ Normal Mode'}
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.06em', display: 'block', marginBottom: '6px' }}>ACTION</label>
          <button onClick={run} disabled={loading} style={{
            padding: '8px 12px', borderRadius: 'var(--radius-sm)', cursor: loading ? 'default' : 'pointer',
            background: loading ? 'var(--bg-secondary)' : 'var(--accent-cyan)',
            border: 'none', color: loading ? 'var(--text-muted)' : '#0c1a2a',
            fontSize: '12px', fontFamily: 'var(--font-sans)', fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
          }}>
            <Activity size={12} /> {loading ? 'Detecting…' : 'Run AI Detection'}
          </button>
        </div>
      </div>

      {/* Chart */}
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)', padding: '18px',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
            {metric.toUpperCase()} — {zone} · Last 24 Hours
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            Current: {values[values.length - 1]} {cfg.unit} · Threshold: {cfg.threshold} {cfg.unit}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={chartData}>
            <XAxis dataKey="time" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} interval={3} />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-bright)', borderRadius: 'var(--radius-sm)', fontSize: '12px' }} />
            <ReferenceLine y={cfg.threshold} stroke="var(--critical)" strokeDasharray="4 4" strokeOpacity={0.6} label={{ value: 'Threshold', fill: 'var(--critical)', fontSize: 10, position: 'right' }} />
            <Line type="monotone" dataKey="value" stroke="var(--accent-cyan)" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: 'var(--accent-cyan)' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Results */}
      {result && !result.error && (
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px',
          animation: 'slideIn 0.3s ease',
        }}>
          {/* Detection result */}
          <div style={{
            background: 'var(--bg-card)',
            border: `1px solid ${result.anomaly_detected ? 'var(--critical)' : 'var(--low)'}`,
            borderRadius: 'var(--radius-md)', padding: '18px',
            boxShadow: result.anomaly_detected ? 'var(--shadow-glow-critical)' : 'none',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              {result.anomaly_detected
                ? <AlertTriangle size={18} color="var(--critical)" />
                : <TrendingUp size={18} color="var(--low)" />}
              <span style={{ fontSize: '14px', fontWeight: 700, color: result.anomaly_detected ? 'var(--critical)' : 'var(--low)' }}>
                {result.anomaly_detected ? 'ANOMALY DETECTED' : 'PATTERN NORMAL'}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                ['Anomaly Score', `${result.anomaly_score}/100`],
                ['Trend', result.trend],
                ['Alert Level', result.alert_level?.toUpperCase()],
                ['Pattern', result.pattern],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{k}</span>
                  <span style={{ fontSize: '12px', color: alertColor, fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Explanation & action */}
          <div style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)', padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px',
          }}>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.06em', marginBottom: '8px' }}>
                AI EXPLANATION
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.6 }}>{result.explanation}</p>
            </div>
            <div style={{
              padding: '12px', background: result.anomaly_detected ? 'var(--critical-glow)' : 'var(--low-glow)',
              border: `1px solid ${result.anomaly_detected ? 'rgba(239,68,68,0.3)' : 'rgba(34,197,94,0.3)'}`,
              borderRadius: 'var(--radius-sm)',
            }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.06em', marginBottom: '6px' }}>
                RECOMMENDED ACTION
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-primary)', lineHeight: 1.5 }}>{result.recommended_action}</p>
            </div>
          </div>
        </div>
      )}

      {result?.error && (
        <div style={{ padding: '14px', background: 'var(--critical-glow)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-md)', color: 'var(--critical)', fontSize: '13px' }}>
          Error: {result.error}
        </div>
      )}
    </div>
  )
}
