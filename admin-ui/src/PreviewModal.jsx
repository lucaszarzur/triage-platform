import { useState, useRef, useEffect } from 'react'

function matchesCondition(c, resposta) {
  const r = resposta.toLowerCase().trim()
  const v = (c.valor || '').toLowerCase().trim()
  if (c.tipo === 'CONTEM') return r.includes(v)
  if (c.tipo === 'IGUAL') return r === v
  return false
}

function resolveNextStep(etapa, resposta, etapas, currentIdx) {
  for (const c of (etapa.condicoes || [])) {
    if (matchesCondition(c, resposta)) {
      const idx = etapas.findIndex(e => e.campo === c.irParaCampo)
      if (idx >= 0 && idx !== currentIdx) return idx
    }
  }
  return currentIdx + 1
}

const BOT = 'bot'
const USER = 'user'

export function PreviewModal({ template, nodes, onClose }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [currentStep, setCurrentStep] = useState(0)
  const [done, setDone] = useState(false)
  const bottomRef = useRef(null)

  // Build preview template from current editor nodes
  const previewTemplate = (() => {
    const startNode = nodes.find(n => n.id === 'start')
    const etapas = nodes
      .filter(n => n.type === 'stepNode')
      .sort((a, b) => a.position.y - b.position.y)
      .map((n, i) => ({
        campo: n.data.campo,
        pergunta: n.data.pergunta,
        ordem: i,
        condicoes: n.data.condicoes || []
      }))
    return {
      ...template,
      saudacao: startNode?.data.saudacao || template.saudacao,
      nomeParceiro: startNode?.data.nomeParceiro || template.nomeParceiro,
      etapas
    }
  })()

  const addMsg = (from, text) =>
    setMessages(ms => [...ms, { from, text, id: Date.now() + Math.random() }])

  useEffect(() => {
    const saudacao = (previewTemplate.saudacao || '')
      .replace('{nome}', 'Visitante')
      .replace('{nomeParceiro}', previewTemplate.nomeParceiro || 'Empresa')
    addMsg(BOT, saudacao)
    if (previewTemplate.etapas.length > 0) {
      addMsg(BOT, previewTemplate.etapas[0].pergunta)
    } else {
      addMsg(BOT, 'Nenhuma etapa configurada neste template.')
      setDone(true)
    }
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    const text = input.trim()
    if (!text || done) return
    setInput('')
    addMsg(USER, text)

    const etapas = previewTemplate.etapas
    const etapa = etapas[currentStep]
    if (!etapa) return

    const nextIdx = resolveNextStep(etapa, text, etapas, currentStep)

    if (nextIdx >= etapas.length) {
      // Collect all answers for summary
      setTimeout(() => {
        addMsg(BOT,
          `✅ Obrigado! Suas informações foram registradas.\n\n` +
          `👨‍💼 *Transferindo para nosso consultor...*\n\nAguarde um momento!`
        )
        setDone(true)
      }, 400)
    } else {
      if (nextIdx !== currentStep + 1) {
        // Show desvio hint
        setTimeout(() => addMsg(BOT, `_(desvio → ${etapas[nextIdx].campo})_`), 200)
      }
      setTimeout(() => {
        addMsg(BOT, etapas[nextIdx].pergunta)
        setCurrentStep(nextIdx)
      }, 500)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  const progress = done ? 100 : Math.round((currentStep / Math.max(previewTemplate.etapas.length, 1)) * 100)

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,.55)',
      zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center'
    }} onClick={onClose}>
      <div style={{
        background: '#fff', borderRadius: 16, width: 400, maxWidth: '95vw',
        height: 620, maxHeight: '90vh', display: 'flex', flexDirection: 'column',
        boxShadow: '0 20px 60px rgba(0,0,0,.3)', overflow: 'hidden'
      }} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{
          background: '#075e54', color: '#fff', padding: '12px 16px',
          display: 'flex', alignItems: 'center', gap: 10
        }}>
          <div style={{
            width: 38, height: 38, borderRadius: '50%', background: '#128c7e',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18
          }}>
            {previewTemplate.icone || '🤖'}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{previewTemplate.nomeParceiro || previewTemplate.nome}</div>
            <div style={{ fontSize: 11, opacity: .8 }}>Simulação de conversa</div>
          </div>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', color: '#fff',
            fontSize: 20, cursor: 'pointer', lineHeight: 1, padding: '4px 8px'
          }}>×</button>
        </div>

        {/* Progress */}
        <div style={{ height: 3, background: '#e5e7eb' }}>
          <div style={{
            height: '100%', background: '#25d366',
            width: `${progress}%`, transition: 'width .3s'
          }} />
        </div>

        {/* Messages */}
        <div style={{
          flex: 1, overflowY: 'auto', padding: '16px 12px',
          background: '#ece5dd', display: 'flex', flexDirection: 'column', gap: 8
        }}>
          {messages.map(msg => (
            <div key={msg.id} style={{
              display: 'flex',
              justifyContent: msg.from === USER ? 'flex-end' : 'flex-start'
            }}>
              <div style={{
                maxWidth: '80%', padding: '8px 12px', borderRadius: 10,
                fontSize: 13, lineHeight: 1.5, whiteSpace: 'pre-wrap',
                background: msg.from === USER ? '#dcf8c6' : '#fff',
                boxShadow: '0 1px 2px rgba(0,0,0,.12)',
                borderTopRightRadius: msg.from === USER ? 2 : 10,
                borderTopLeftRadius: msg.from === BOT ? 2 : 10,
                color: msg.text.startsWith('_(') ? '#9ca3af' : '#111'
              }}>
                {msg.text}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{
          padding: '10px 12px', background: '#f0f0f0',
          display: 'flex', gap: 8, alignItems: 'flex-end'
        }}>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            disabled={done}
            placeholder={done ? 'Conversa encerrada' : 'Digite sua resposta...'}
            rows={1}
            style={{
              flex: 1, padding: '8px 12px', borderRadius: 20, border: 'none',
              outline: 'none', fontSize: 13, resize: 'none', lineHeight: 1.5,
              background: done ? '#e5e7eb' : '#fff'
            }}
          />
          <button onClick={handleSend} disabled={done || !input.trim()} style={{
            width: 38, height: 38, borderRadius: '50%',
            background: done || !input.trim() ? '#9ca3af' : '#25d366',
            border: 'none', cursor: done ? 'default' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontSize: 16, flexShrink: 0
          }}>▶</button>
        </div>
      </div>
    </div>
  )
}
