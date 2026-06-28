import React, { useState } from 'react'
import { Bot, Send, User } from 'lucide-react'
import { api } from './recommendations/live chart/reports/data/api'

export default function AIChat({ cityData }) {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'CityGuard AI is ready. Ask for incident priorities, resource guidance, or report notes.' },
  ])
  const [loading, setLoading] = useState(false)

  const send = async () => {
    if (!input.trim()) return
    const next = [...messages, { role: 'user', content: input.trim() }]
    setMessages(next)
    setInput('')
    setLoading(true)
    try {
      const data = await api.chat(input.trim(), next, cityData)
      setMessages([...next, { role: 'assistant', content: data.reply }])
    } catch (err) {
      setMessages([...next, { role: 'assistant', content: `Error: ${err.message}` }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ height: '100%', display: 'grid', gridTemplateRows: '1fr auto', padding: '24px', gap: '14px' }}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '18px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {messages.map((message, index) => {
          const user = message.role === 'user'
          const Icon = user ? User : Bot
          return (
            <div key={`${message.role}-${index}`} style={{ alignSelf: user ? 'flex-end' : 'flex-start', maxWidth: '780px', display: 'flex', gap: '9px', flexDirection: user ? 'row-reverse' : 'row' }}>
              <Icon size={18} color={user ? 'var(--accent-blue)' : 'var(--accent-cyan)'} />
              <div style={{ background: user ? 'var(--accent-blue-glow)' : 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '10px 12px', color: 'var(--text-primary)', fontSize: '13px', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{message.content}</div>
            </div>
          )
        })}
        {loading && <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Gemini is thinking...</div>}
      </div>
      <div style={{ display: 'flex', gap: '10px' }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder="Ask CityGuard AI..." style={{ flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', padding: '11px 12px', outline: 'none' }} />
        <button onClick={send} disabled={loading} title="Send message" style={{ width: '44px', border: 'none', borderRadius: 'var(--radius-sm)', background: 'var(--accent-cyan)', color: '#0c1a2a', display: 'grid', placeItems: 'center', cursor: loading ? 'default' : 'pointer' }}>
          <Send size={17} />
        </button>
      </div>
    </div>
  )
}
