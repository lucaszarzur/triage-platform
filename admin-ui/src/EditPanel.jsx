import { useState } from 'react'

const label = { fontSize: 11, fontWeight: 600, color: '#374151', marginBottom: 4, display: 'block', textTransform: 'uppercase', letterSpacing: '.5px' }
const input = { width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: 13, outline: 'none', marginBottom: 14, boxSizing: 'border-box' }
const ta    = { ...input, minHeight: 90, resize: 'vertical', lineHeight: 1.5 }
const sec   = { fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: '#6b7280', marginBottom: 10 }
const hint  = { fontSize: 11, color: '#9ca3af', lineHeight: 1.6, marginTop: -10, marginBottom: 14 }

function ConditionItem({ c, onRemove }) {
  return (
    <div style={{
      background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 8,
      padding: '7px 10px', marginBottom: 6, display: 'flex', alignItems: 'flex-start', gap: 8
    }}>
      <div style={{ flex: 1, fontSize: 12, color: '#374151', lineHeight: 1.5 }}>
        Se resposta <strong>{c.tipo === 'CONTEM' ? 'contém' : 'é igual a'}</strong> <code>"{c.valor}"</code><br />
        → ir para <strong>{c.irParaCampo}</strong>
      </div>
      <button onClick={onRemove} style={{
        background: 'none', border: 'none', cursor: 'pointer',
        color: '#ef4444', fontSize: 16, lineHeight: 1, padding: 0, flexShrink: 0
      }}>×</button>
    </div>
  )
}

function AddConditionForm({ allCampos, currentCampo, onAdd }) {
  const [form, setForm] = useState({ tipo: 'CONTEM', valor: '', irParaCampo: '' })
  const targets = allCampos.filter(c => c !== currentCampo)

  const handleAdd = () => {
    if (!form.valor.trim() || !form.irParaCampo) return
    onAdd(form)
    setForm({ tipo: 'CONTEM', valor: '', irParaCampo: '' })
  }

  return (
    <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 12, marginTop: 8 }}>
      <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
        <select
          value={form.tipo}
          onChange={e => setForm(f => ({ ...f, tipo: e.target.value }))}
          style={{ ...input, marginBottom: 0, width: 110, flex: 'none' }}
        >
          <option value="CONTEM">contém</option>
          <option value="IGUAL">igual a</option>
        </select>
        <input
          type="text"
          value={form.valor}
          onChange={e => setForm(f => ({ ...f, valor: e.target.value }))}
          placeholder='valor...'
          style={{ ...input, marginBottom: 0, flex: 1 }}
        />
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <select
          value={form.irParaCampo}
          onChange={e => setForm(f => ({ ...f, irParaCampo: e.target.value }))}
          style={{ ...input, marginBottom: 0, flex: 1 }}
        >
          <option value="">→ ir para...</option>
          {targets.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <button onClick={handleAdd} disabled={!form.valor.trim() || !form.irParaCampo} style={{
          background: '#f97316', color: '#fff', border: 'none', borderRadius: 8,
          padding: '0 14px', fontSize: 12, cursor: 'pointer', fontWeight: 600,
          opacity: !form.valor.trim() || !form.irParaCampo ? .5 : 1, flexShrink: 0
        }}>
          + Adicionar
        </button>
      </div>
    </div>
  )
}

export function EditPanel({ node, allCampos = [], onUpdate, onDelete, onAdd }) {

  if (!node) {
    return (
      <div style={{ padding: 24 }}>
        <p style={sec}>Painel de Edição</p>
        <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 20, lineHeight: 1.6 }}>
          Clique em um bloco no canvas para editar seus campos.
        </p>
        <p style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.6 }}>
          Use o botão <strong>+</strong> entre dois blocos para inserir uma etapa naquela posição.
        </p>
        <hr style={{ borderColor: '#e5e7eb', margin: '20px 0' }} />
        <button onClick={onAdd} style={{
          width: '100%', padding: '10px 16px', background: '#3b82f6', color: '#fff',
          border: 'none', borderRadius: 8, fontSize: 13, cursor: 'pointer', fontWeight: 600
        }}>
          + Adicionar Etapa no Final
        </button>
      </div>
    )
  }

  if (node.type === 'startNode') {
    return (
      <div style={{ padding: 24 }}>
        <p style={sec}>🟢 Início</p>
        <label style={label}>Nome do Parceiro</label>
        <input style={input} value={node.data.nomeParceiro || ''} placeholder="ex: Oficina do João"
          onChange={e => onUpdate(node.id, { nomeParceiro: e.target.value })} />
        <label style={label}>Telefone do Consultor (DDI + número)</label>
        <input style={input} value={node.data.consultorPhone || ''} placeholder="ex: 5541999990000"
          onChange={e => onUpdate(node.id, { consultorPhone: e.target.value })} />
        <label style={label}>Mensagem de Saudação</label>
        <textarea style={ta} value={node.data.saudacao || ''}
          onChange={e => onUpdate(node.id, { saudacao: e.target.value })} />
        <p style={hint}>Use <code>{'{nome}'}</code> para o nome do cliente e <code>{'{nomeParceiro}'}</code> para o parceiro.</p>
      </div>
    )
  }

  if (node.type === 'stepNode') {
    const condicoes = node.data.condicoes || []
    const handleRemoveCond = (i) => {
      onUpdate(node.id, { condicoes: condicoes.filter((_, j) => j !== i) })
    }
    const handleAddCond = (c) => {
      onUpdate(node.id, { condicoes: [...condicoes, c] })
    }

    return (
      <div style={{ padding: 24 }}>
        <p style={sec}>📝 Etapa</p>

        <label style={label}>Campo (identificador interno)</label>
        <input style={input} value={node.data.campo || ''} placeholder="ex: problema, cargo"
          onChange={e => onUpdate(node.id, { campo: e.target.value })} />

        <label style={label}>Pergunta enviada ao cliente</label>
        <textarea style={ta} value={node.data.pergunta || ''} placeholder="Digite a pergunta..."
          onChange={e => onUpdate(node.id, { pergunta: e.target.value })} />
        <p style={hint}>Use *negrito* e _itálico_ (Markdown WhatsApp).</p>

        <hr style={{ borderColor: '#e5e7eb', margin: '4px 0 16px' }} />

        <p style={{ ...sec, color: '#ea580c' }}>⚡ Desvios Condicionais</p>
        <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 10, lineHeight: 1.5 }}>
          Se a resposta do cliente satisfizer uma condição, o fluxo pula para outra etapa.
        </p>

        {condicoes.length === 0 && (
          <p style={{ fontSize: 12, color: '#9ca3af', marginBottom: 8 }}>Nenhum desvio configurado.</p>
        )}
        {condicoes.map((c, i) => (
          <ConditionItem key={i} c={c} onRemove={() => handleRemoveCond(i)} />
        ))}

        {allCampos.filter(c => c !== node.data.campo).length > 0
          ? <AddConditionForm allCampos={allCampos} currentCampo={node.data.campo} onAdd={handleAddCond} />
          : <p style={{ fontSize: 12, color: '#9ca3af' }}>Adicione mais etapas para criar desvios.</p>
        }

        <hr style={{ borderColor: '#e5e7eb', margin: '16px 0' }} />

        <button onClick={() => onDelete(node.id)} style={{
          width: '100%', padding: '9px 16px', background: '#fef2f2',
          color: '#dc2626', border: '1px solid #fca5a5',
          borderRadius: 8, fontSize: 13, cursor: 'pointer', fontWeight: 600
        }}>
          🗑️ Remover esta etapa
        </button>
      </div>
    )
  }

  if (node.type === 'handoffNode') {
    return (
      <div style={{ padding: 24 }}>
        <p style={sec}>🔴 Handoff</p>
        <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.7 }}>Após a última etapa, o sistema:</p>
        <ol style={{ fontSize: 13, color: '#374151', lineHeight: 2, paddingLeft: 18 }}>
          <li>Gera um resumo com IA</li>
          <li>Envia o resumo ao cliente</li>
          <li>Notifica o consultor configurado no nó Início</li>
        </ol>
        <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 12 }}>Este bloco não é editável.</p>
      </div>
    )
  }

  return null
}
