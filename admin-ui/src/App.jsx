import { useState, useEffect } from 'react'
import { WorkflowEditor } from './WorkflowEditor'
import { NewTemplateModal } from './NewTemplateModal'
import { getTemplates, getConfig } from './api'

export default function App() {
  const [templates, setTemplates] = useState([])
  const [config, setConfig] = useState({})
  const [selectedId, setSelectedId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showNewModal, setShowNewModal] = useState(false)

  useEffect(() => {
    Promise.all([getTemplates(), getConfig()]).then(([tmps, cfg]) => {
      setTemplates(tmps)
      setConfig(cfg)
      setSelectedId(cfg.templateAtivoId || tmps[0]?.id)
      setLoading(false)
    })
  }, [])

  const selectedTemplate = templates.find(t => t.id === selectedId)

  const handleSaved = (updated) => {
    setTemplates(ts => ts.map(t => t.id === updated.id ? updated : t))
  }

  const handleActivated = (id) => {
    setConfig(c => ({ ...c, templateAtivoId: id }))
  }

  const handleCreated = (novo) => {
    setTemplates(ts => [...ts, novo])
    setSelectedId(novo.id)
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* Top nav */}
      <div style={{
        height: 44, background: '#0f172a', display: 'flex', alignItems: 'center',
        padding: '0 20px', gap: 16, flexShrink: 0, borderBottom: '1px solid #1e293b'
      }}>
        <a href="/admin/index.html" style={{
          color: '#64748b', fontSize: 12, textDecoration: 'none', display: 'flex',
          alignItems: 'center', gap: 4
        }}>
          ← Painel Admin
        </a>
        <span style={{ color: '#334155' }}>|</span>
        <span style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 13 }}>⚡ Workflow Editor</span>

        <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
          <button onClick={() => setShowNewModal(true)} style={{
            background: '#1d4ed8', color: '#fff', border: 'none',
            borderRadius: 8, padding: '4px 12px', fontSize: 11,
            cursor: 'pointer', whiteSpace: 'nowrap', fontWeight: 600
          }}>+ Novo</button>
          {templates.map(t => (
            <button key={t.id} onClick={() => setSelectedId(t.id)} style={{
              background: t.id === selectedId ? '#1d4ed8' : 'transparent',
              color: t.id === selectedId ? '#fff' : '#64748b',
              border: t.id === selectedId ? 'none' : '1px solid #1e293b',
              borderRadius: 8, padding: '4px 12px', fontSize: 11,
              cursor: 'pointer', whiteSpace: 'nowrap'
            }}>
              {t.icone} {t.nome}
            </button>
          ))}
        </div>
      </div>

      {/* Editor */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center',
            height: '100%', color: '#6b7280', fontSize: 14 }}>
            Carregando templates...
          </div>
        ) : selectedTemplate ? (
          <WorkflowEditor
            key={selectedTemplate.id}
            template={selectedTemplate}
            activeTemplateId={config.templateAtivoId}
            onSaved={handleSaved}
            onActivated={handleActivated}
          />
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center',
            height: '100%', color: '#6b7280' }}>
            Nenhum template encontrado.
          </div>
        )}
      </div>

      {showNewModal && (
        <NewTemplateModal
          onCreated={handleCreated}
          onClose={() => setShowNewModal(false)}
        />
      )}
    </div>
  )
}
