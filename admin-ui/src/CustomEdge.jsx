import { getSmoothStepPath, EdgeLabelRenderer, BaseEdge } from '@xyflow/react'

export function CustomEdge({
  id, sourceX, sourceY, targetX, targetY,
  sourcePosition, targetPosition, data
}) {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX, sourceY, sourcePosition,
    targetX, targetY, targetPosition
  })

  return (
    <>
      <BaseEdge id={id} path={edgePath} style={{ stroke: '#94a3b8', strokeWidth: 2 }} />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
            zIndex: 10
          }}
          className="nodrag nopan"
        >
          <button
            onClick={() => data?.onInsert?.()}
            title="Inserir etapa aqui"
            style={{
              width: 24, height: 24, borderRadius: '50%',
              background: '#3b82f6', color: '#fff',
              border: '2px solid #fff', cursor: 'pointer',
              fontSize: 18, lineHeight: 1, padding: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(59,130,246,.5)',
              transition: 'transform .12s, box-shadow .12s'
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.25)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(59,130,246,.7)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)';    e.currentTarget.style.boxShadow = '0 2px 8px rgba(59,130,246,.5)' }}
          >+</button>
        </div>
      </EdgeLabelRenderer>
    </>
  )
}
