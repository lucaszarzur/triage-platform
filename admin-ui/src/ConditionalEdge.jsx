import { getBezierPath, EdgeLabelRenderer, BaseEdge } from '@xyflow/react'

export function ConditionalEdge({
  id, sourceX, sourceY, targetX, targetY,
  sourcePosition, targetPosition, data
}) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX, sourceY, sourcePosition,
    targetX, targetY, targetPosition,
    curvature: 0.6
  })

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{ stroke: '#f97316', strokeDasharray: '6 4', strokeWidth: 2 }}
      />
      {data?.label && (
        <EdgeLabelRenderer>
          <div style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'none',
            zIndex: 10
          }}>
            <span style={{
              background: '#fff7ed', border: '1px solid #f97316',
              borderRadius: 6, padding: '2px 8px',
              fontSize: 10, color: '#c2410c', fontWeight: 600,
              whiteSpace: 'nowrap', boxShadow: '0 1px 4px rgba(0,0,0,.1)'
            }}>
              ⚡ {data.label}
            </span>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  )
}
