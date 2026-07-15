import React from 'react'
import { T } from '../data.js'
import NetworkTab from './Network.jsx'
import PipelineTab from './Pipeline.jsx'

export default function NetworkPipelineTab({ m, setTab }) {
  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <NetworkTab m={m} setTab={setTab} />
      <div style={{
        borderTop: `1px dashed ${T.line}`, paddingTop: 4, marginTop: 4,
        fontFamily: T.mono, fontSize: 10.5, color: T.inkSoft, letterSpacing: '0.04em',
      }}>
        SOURCE-TO-DOORSTEP PIPELINE
      </div>
      <PipelineTab />
    </div>
  )
}
