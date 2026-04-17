import { Handle, Position } from '@xyflow/react'

const truncate = (str, max) =>
  str && str.length > max ? str.substring(0, max) + '…' : (str || '')

export function StartNode({ data, selected }) {
  return (
    <div style={{
      background: selected ? '#bbf7d0' : '#dcfce7',
      border: `2px solid ${selected ? '#16a34a' : '#22c55e'}`,
      borderRadius: 12, padding: '12px 16px', minWidth: 300
    }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: '#15803d', textTransform: 'uppercase', marginBottom: 6 }}>
        🟢 Início — Saudação
      </div>
      <div style={{ fontSize: 12, color: '#374151', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
        {truncate(data.saudacao, 140) || 'Clique para configurar a saudação'}
      </div>
      {data.nomeParceiro && (
        <div style={{ marginTop: 8, fontSize: 11, color: '#16a34a', fontWeight: 600 }}>
          📍 {data.nomeParceiro}
        </div>
      )}
      <Handle type="source" position={Position.Bottom} style={{ background: '#22c55e', width: 10, height: 10 }} />
    </div>
  )
}

export function StepNode({ data, selected }) {
  const condCount = (data.condicoes || []).length

  return (
    <div style={{
      background: selected ? '#dbeafe' : '#eff6ff',
      border: `2px solid ${selected ? '#2563eb' : '#3b82f6'}`,
      borderRadius: 12, padding: '12px 16px', minWidth: 300
    }}>
      <Handle type="target" position={Position.Top} style={{ background: '#3b82f6', width: 10, height: 10 }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span style={{
          background: '#2563eb', color: '#fff', borderRadius: 6,
          padding: '2px 10px', fontSize: 11, fontWeight: 700
        }}>
          📝 {data.campo || 'campo'}
        </span>
        {condCount > 0 && (
          <span style={{
            background: '#fff7ed', border: '1px solid #f97316',
            borderRadius: 6, padding: '2px 8px',
            fontSize: 10, color: '#c2410c', fontWeight: 600
          }}>
            ⚡ {condCount} desvio{condCount > 1 ? 's' : ''}
          </span>
        )}
      </div>

      <div style={{ fontSize: 12, color: '#374151', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
        {truncate(data.pergunta, 110) || 'Clique para configurar a pergunta'}
      </div>

      <Handle type="source" position={Position.Bottom} style={{ background: '#3b82f6', width: 10, height: 10 }} />
    </div>
  )
}

export function HandoffNode({ selected }) {
  return (
    <div style={{
      background: selected ? '#fed7aa' : '#fff7ed',
      border: `2px solid ${selected ? '#ea580c' : '#f97316'}`,
      borderRadius: 12, padding: '12px 16px', minWidth: 300
    }}>
      <Handle type="target" position={Position.Top} style={{ background: '#f97316', width: 10, height: 10 }} />
      <div style={{ fontSize: 11, fontWeight: 700, color: '#c2410c', textTransform: 'uppercase', marginBottom: 6 }}>
        🔴 Handoff
      </div>
      <div style={{ fontSize: 12, color: '#374151' }}>
        Triagem concluída → resumo ao cliente + notifica consultor
      </div>
    </div>
  )
}
