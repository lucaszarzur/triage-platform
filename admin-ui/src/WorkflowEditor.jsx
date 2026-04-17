import { useState, useCallback, useEffect, useRef } from 'react'
import {
  ReactFlow, Background, Controls, MiniMap,
  useNodesState, useEdgesState
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { StartNode, StepNode, HandoffNode } from './nodes'
import { CustomEdge } from './CustomEdge'
import { ConditionalEdge } from './ConditionalEdge'
import { EditPanel } from './EditPanel'
import { PreviewModal } from './PreviewModal'
import { saveTemplate, activateTemplate } from './api'

const nodeTypes = { startNode: StartNode, stepNode: StepNode, handoffNode: HandoffNode }
const edgeTypes = { custom: CustomEdge, conditional: ConditionalEdge }

const SPACING = 170

function templateToNodes(template) {
  const etapas = template.etapas || []
  return [
    {
      id: 'start', type: 'startNode',
      position: { x: 60, y: 0 },
      data: {
        saudacao: template.saudacao || '',
        nomeParceiro: template.nomeParceiro || '',
        consultorPhone: template.consultorPhone || ''
      },
      deletable: false
    },
    ...etapas.map((e, i) => ({
      id: `step-${i}`, type: 'stepNode',
      position: { x: 60, y: (i + 1) * SPACING },
      data: { campo: e.campo, pergunta: e.pergunta, condicoes: e.condicoes || [] }
    })),
    {
      id: 'handoff', type: 'handoffNode',
      position: { x: 60, y: (etapas.length + 1) * SPACING },
      data: {}, deletable: false
    }
  ]
}

function generateEdges(nodes, insertRef) {
  const sorted = [...nodes].sort((a, b) => a.position.y - b.position.y)
  return sorted.slice(0, -1).map((node, i) => ({
    id: `e-${i}`,
    source: node.id,
    target: sorted[i + 1].id,
    type: 'custom',
    data: { onInsert: () => insertRef?.current?.(node.id) }
  }))
}

function generateConditionalEdges(nodes) {
  const edges = []
  nodes.filter(n => n.type === 'stepNode').forEach(node => {
    ;(node.data.condicoes || []).forEach((c, i) => {
      const target = nodes.find(n => n.type === 'stepNode' && n.data.campo === c.irParaCampo)
      if (target) {
        edges.push({
          id: `cond-${node.id}-${i}`,
          source: node.id,
          target: target.id,
          type: 'conditional',
          data: { label: `${c.tipo === 'CONTEM' ? 'contém' : 'é'} "${c.valor}"` }
        })
      }
    })
  })
  return edges
}

function allEdges(nodes, insertRef) {
  return [...generateEdges(nodes, insertRef), ...generateConditionalEdges(nodes)]
}

function nodesToEtapas(nodes) {
  return nodes
    .filter(n => n.type === 'stepNode')
    .sort((a, b) => a.position.y - b.position.y)
    .map((n, i) => ({
      campo: n.data.campo,
      pergunta: n.data.pergunta,
      ordem: i,
      condicoes: n.data.condicoes || []
    }))
}

export function WorkflowEditor({ template, activeTemplateId, onSaved, onActivated }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges] = useEdgesState([])
  const [selectedId, setSelectedId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const [showPreview, setShowPreview] = useState(false)

  const insertAfterRef = useRef(null)

  const insertAfter = useCallback((sourceId) => {
    setNodes(nds => {
      const sourceNode = nds.find(n => n.id === sourceId)
      if (!sourceNode) return nds
      const insertY = sourceNode.position.y + SPACING
      const newId = `step-${Date.now()}`
      const shifted = nds.map(n =>
        n.position.y >= insertY ? { ...n, position: { ...n.position, y: n.position.y + SPACING } } : n
      )
      const newNode = {
        id: newId, type: 'stepNode',
        position: { x: 60, y: insertY },
        data: { campo: 'novo_campo', pergunta: 'Digite a pergunta aqui...', condicoes: [] }
      }
      const updated = [...shifted, newNode]
      setEdges(allEdges(updated, insertAfterRef))
      setSelectedId(newId)
      return updated
    })
  }, [setNodes, setEdges])

  insertAfterRef.current = insertAfter

  useEffect(() => {
    const n = templateToNodes(template)
    setNodes(n)
    setEdges(allEdges(n, insertAfterRef))
    setSelectedId(null)
  }, [template.id])

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const onNodeDragStop = useCallback(() => {
    setNodes(nds => { setEdges(allEdges(nds, insertAfterRef)); return nds })
  }, [setNodes, setEdges])

  const onNodeClick = useCallback((_, node) => setSelectedId(node.id), [])
  const onPaneClick = useCallback(() => setSelectedId(null), [])

  const updateNodeData = useCallback((id, newData) => {
    setNodes(nds => {
      const updated = nds.map(n => n.id === id ? { ...n, data: { ...n.data, ...newData } } : n)
      if ('condicoes' in newData) setEdges(allEdges(updated, insertAfterRef))
      return updated
    })
  }, [setNodes, setEdges])

  const deleteNode = useCallback((id) => {
    setNodes(nds => {
      const filtered = nds.filter(n => n.id !== id)
      setEdges(allEdges(filtered, insertAfterRef))
      return filtered
    })
    setSelectedId(null)
  }, [setNodes, setEdges])

  const addStepAtEnd = useCallback(() => {
    setNodes(nds => {
      const lastStep = [...nds]
        .filter(n => n.id !== 'handoff')
        .sort((a, b) => a.position.y - b.position.y)
        .at(-1)
      insertAfterRef.current?.(lastStep?.id ?? 'start')
      return nds
    })
  }, [])

  const save = async () => {
    setSaving(true)
    try {
      const startNode = nodes.find(n => n.id === 'start')
      const payload = {
        saudacao: startNode?.data.saudacao,
        nomeParceiro: startNode?.data.nomeParceiro,
        consultorPhone: startNode?.data.consultorPhone,
        etapas: nodesToEtapas(nodes)
      }
      const updated = await saveTemplate(template.id, payload)
      onSaved?.(updated)
      showToast('Salvo com sucesso!')
    } catch { showToast('Erro ao salvar.', 'danger') }
    setSaving(false)
  }

  const activate = async () => {
    try {
      await activateTemplate(template.id)
      onActivated?.(template.id)
      showToast('Template ativado!')
    } catch { showToast('Erro ao ativar.', 'danger') }
  }

  const selectedNode = nodes.find(n => n.id === selectedId) || null
  const isActive = template.id === activeTemplateId
  const allCampos = nodes.filter(n => n.type === 'stepNode')
    .sort((a, b) => a.position.y - b.position.y)
    .map(n => n.data.campo)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

      {/* Toolbar */}
      <div style={{
        height: 52, background: '#1e293b', display: 'flex', alignItems: 'center',
        padding: '0 20px', gap: 12, flexShrink: 0, borderBottom: '1px solid #334155'
      }}>
        <span style={{ color: '#f1f5f9', fontSize: 14 }}>
          {template.icone} <strong>{template.nome}</strong>
        </span>
        {isActive && (
          <span style={{
            background: '#22c55e', color: '#fff', fontSize: 11,
            fontWeight: 700, padding: '2px 10px', borderRadius: 20
          }}>ATIVO</span>
        )}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button onClick={() => setShowPreview(true)} style={{
            background: 'transparent', color: '#94a3b8',
            border: '1px solid #475569', borderRadius: 8,
            padding: '6px 14px', fontSize: 12, cursor: 'pointer'
          }}>👁️ Preview</button>
          {!isActive && (
            <button onClick={activate} style={{
              background: 'transparent', color: '#22c55e',
              border: '1px solid #22c55e', borderRadius: 8,
              padding: '6px 14px', fontSize: 12, cursor: 'pointer'
            }}>✅ Ativar</button>
          )}
          <button onClick={save} disabled={saving} style={{
            background: '#3b82f6', color: '#fff', border: 'none',
            borderRadius: 8, padding: '6px 16px', fontSize: 12,
            cursor: 'pointer', fontWeight: 600, opacity: saving ? .7 : 1
          }}>
            {saving ? 'Salvando...' : '💾 Salvar'}
          </button>
        </div>
      </div>

      {/* Canvas + Panel */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div style={{ flex: 1 }}>
          <ReactFlow
            nodes={nodes} edges={edges}
            nodeTypes={nodeTypes} edgeTypes={edgeTypes}
            onNodesChange={onNodesChange}
            onNodeClick={onNodeClick}
            onNodeDragStop={onNodeDragStop}
            onPaneClick={onPaneClick}
            fitView fitViewOptions={{ padding: 0.3 }}
            deleteKeyCode={null}
            edgesFocusable={false} edgesUpdatable={false} connectOnClick={false}
          >
            <Background color="#e2e8f0" gap={24} size={1.5} />
            <Controls style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
            <MiniMap
              nodeColor={n => n.type === 'startNode' ? '#22c55e' : n.type === 'handoffNode' ? '#f97316' : '#3b82f6'}
              style={{ background: '#1e293b', border: '1px solid #334155' }}
            />
          </ReactFlow>
        </div>

        <div style={{
          width: 300, background: '#f8fafc',
          borderLeft: '1px solid #e2e8f0', overflowY: 'auto', flexShrink: 0
        }}>
          <EditPanel
            node={selectedNode}
            allCampos={allCampos}
            onUpdate={updateNodeData}
            onDelete={deleteNode}
            onAdd={addStepAtEnd}
          />
        </div>
      </div>

      {showPreview && (
        <PreviewModal
          template={template}
          nodes={nodes}
          onClose={() => setShowPreview(false)}
        />
      )}

      {toast && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
          background: toast.type === 'danger' ? '#ef4444' : '#22c55e',
          color: '#fff', padding: '12px 20px', borderRadius: 10,
          fontSize: 13, fontWeight: 600, boxShadow: '0 4px 16px rgba(0,0,0,.25)'
        }}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}
