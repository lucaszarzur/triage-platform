import { useState } from 'react'
import { createTemplate } from './api'

function toSegmento(nome) {
  return nome.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
}

const inputStyle = {
  width: '100%', padding: '8px 10px', borderRadius: 8,
  border: '1px solid #d1d5db', fontSize: 13, outline: 'none',
  boxSizing: 'border-box'
}
const labelStyle = { fontSize: 11, fontWeight: 600, color: '#374151',
  textTransform: 'uppercase', letterSpacing: '.5px', display: 'block', marginBottom: 4 }

export function NewTemplateModal({ onCreated, onClose }) {
  const [form, setForm] = useState({
    icone: '🤖', nome: '', segmento: '', descricao: '',
    nomeParceiro: '', consultorPhone: '', saudacao: ''
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const handleNome = (v) => setForm(f => ({
    ...f, nome: v,
    segmento: f.segmento === toSegmento(f.nome) ? toSegmento(v) : f.segmento
  }))

  const handleSave = async () => {
    if (!form.nome.trim() || !form.segmento.trim()) {
      setError('Nome e Chave são obrigatórios.'); return
    }
    setSaving(true); setError('')
    try {
      const novo = await createTemplate({ ...form, etapas: [] })
      onCreated(novo)
      onClose()
    } catch (e) { setError(e || 'Erro ao criar segmento.') }
    setSaving(false)
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)',
      zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center'
    }} onClick={onClose}>
      <div style={{
        background: '#fff', borderRadius: 16, width: 560, maxWidth: '95vw',
        maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,.3)'
      }} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{
          padding: '20px 24px 16px', borderBottom: '1px solid #e5e7eb',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center'
        }}>
          <h5 style={{ margin: 0, fontWeight: 700, fontSize: 16 }}>➕ Novo Segmento</h5>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 20, color: '#6b7280', lineHeight: 1
          }}>×</button>
        </div>

        {/* Body */}
        <div style={{ padding: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div>
              <label style={labelStyle}>Ícone</label>
              <input style={{ ...inputStyle, textAlign: 'center', fontSize: '1.4rem' }}
                value={form.icone} maxLength={4}
                onChange={e => set('icone', e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Nome</label>
              <input style={inputStyle} value={form.nome}
                placeholder="ex: Clínica de Estética"
                onChange={e => handleNome(e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Chave única</label>
              <input style={{ ...inputStyle, fontFamily: 'monospace' }}
                value={form.segmento} placeholder="clinica_estetica"
                onChange={e => set('segmento', e.target.value)} />
              <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 3 }}>Minúsculas, sem espaços</p>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Descrição</label>
            <input style={inputStyle} value={form.descricao}
              placeholder="Breve descrição do que este segmento faz"
              onChange={e => set('descricao', e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div>
              <label style={labelStyle}>Nome do Parceiro</label>
              <input style={inputStyle} value={form.nomeParceiro}
                placeholder="ex: Clínica Bella"
                onChange={e => set('nomeParceiro', e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Telefone do Consultor</label>
              <input style={inputStyle} value={form.consultorPhone}
                placeholder="ex: 5541999990000"
                onChange={e => set('consultorPhone', e.target.value)} />
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Mensagem de Saudação</label>
            <textarea style={{ ...inputStyle, minHeight: 80, resize: 'vertical', lineHeight: 1.5 }}
              value={form.saudacao}
              placeholder={'Olá, {nome}! Bem-vindo à *{nomeParceiro}*!\n\nSou o assistente e vou te ajudar.'}
              onChange={e => set('saudacao', e.target.value)} />
            <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 3 }}>
              Use <code>{'{nome}'}</code> e <code>{'{nomeParceiro}'}</code> como variáveis.
            </p>
          </div>

          <div style={{
            background: '#eff6ff', border: '1px solid #bfdbfe',
            borderRadius: 8, padding: '10px 14px', fontSize: 12, color: '#1e40af'
          }}>
            💡 Após criar, o segmento abrirá no <strong>Workflow Editor</strong> para você adicionar as etapas.
          </div>

          {error && (
            <div style={{
              marginTop: 12, background: '#fef2f2', border: '1px solid #fca5a5',
              borderRadius: 8, padding: '8px 14px', fontSize: 12, color: '#dc2626'
            }}>{error}</div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 24px', borderTop: '1px solid #e5e7eb',
          display: 'flex', justifyContent: 'flex-end', gap: 8
        }}>
          <button onClick={onClose} style={{
            padding: '8px 16px', borderRadius: 8, border: '1px solid #d1d5db',
            background: '#fff', fontSize: 13, cursor: 'pointer'
          }}>Cancelar</button>
          <button onClick={handleSave} disabled={saving} style={{
            padding: '8px 20px', borderRadius: 8, border: 'none',
            background: '#3b82f6', color: '#fff', fontSize: 13,
            fontWeight: 600, cursor: 'pointer', opacity: saving ? .7 : 1
          }}>
            {saving ? 'Criando...' : '✅ Criar Segmento'}
          </button>
        </div>
      </div>
    </div>
  )
}
