import React from 'react'
import { RefreshCcw } from 'lucide-react'

export default function TopBar({ lastUpdated, onRefresh, loading }) {
  return (
    <header style={{ height: '58px', borderBottom: '1px solid var(--border)', background: 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px' }}>
      <div>
        <div style={{ fontSize: '14px', fontWeight: 700 }}>Emergency Operations Center</div>
        <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
          Last updated: {lastUpdated ? lastUpdated.toLocaleTimeString() : 'waiting for data'}
        </div>
      </div>
      <button onClick={onRefresh} disabled={loading} title="Refresh city status" style={{ width: '34px', height: '34px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-secondary)', cursor: loading ? 'default' : 'pointer', display: 'grid', placeItems: 'center' }}>
        <RefreshCcw size={15} />
      </button>
    </header>
  )
}
