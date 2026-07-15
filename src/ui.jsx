import React, { useState } from 'react'
import { AlertTriangle, TrendingUp, TrendingDown, Minus, Bot, X, ChevronDown, Check, XCircle, FileText } from 'lucide-react'
import { T } from './data.js'

export function Card({ children, style, pad = 20, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: T.paper, border: `1px solid ${T.line}`, borderRadius: 14,
      padding: pad, boxShadow: '0 1px 2px rgba(30,43,36,0.04)', ...style,
    }}>{children}</div>
  )
}

export function Eyebrow({ children, color = T.inkSoft }) {
  return (
    <div style={{
      fontSize: 11, fontWeight: 600, letterSpacing: '0.12em',
      textTransform: 'uppercase', color, fontFamily: T.mono,
    }}>{children}</div>
  )
}

export function Num({ children, size = 34, color = T.ink }) {
  return (
    <div style={{ fontFamily: T.mono, fontWeight: 600, fontSize: size, color, lineHeight: 1.15 }}>
      {children}
    </div>
  )
}

export function Delta({ value, invert = false }) {
  const good = invert ? value < 0 : value > 0
  const Icon = value === 0 ? Minus : value > 0 ? TrendingUp : TrendingDown
  const col = value === 0 ? T.inkSoft : good ? T.mint : T.claret
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: col, fontSize: 12, fontFamily: T.mono, fontWeight: 500 }}>
      <Icon size={13} strokeWidth={2.4} />
      {value > 0 ? '+' : ''}{value.toFixed(1)}%
    </span>
  )
}

const STATUS_STYLE = {
  'ON TIME': { bg: '#E8F4EC', fg: T.mint },
  'ON PROMISE': { bg: '#E8F4EC', fg: T.mint },
  OPERATIONAL: { bg: '#E8F4EC', fg: T.mint },
  PASSED: { bg: '#E8F4EC', fg: T.mint },
  WATCH: { bg: T.amberSoft, fg: T.amber },
  DELAYED: { bg: T.amberSoft, fg: T.amber },
  DEGRADED: { bg: T.amberSoft, fg: T.amber },
  SAMPLING: { bg: T.brassSoft, fg: T.brass },
  CRITICAL: { bg: T.claretSoft, fg: T.claret },
  BREACHED: { bg: T.claretSoft, fg: T.claret },
  OPEN: { bg: T.amberSoft, fg: T.amber },
  'ACK\u2019D': { bg: T.brassSoft, fg: T.brass },
}
export function Badge({ label }) {
  const s = STATUS_STYLE[label] || { bg: T.ivory, fg: T.inkSoft }
  return (
    <span style={{
      background: s.bg, color: s.fg, fontSize: 11, fontWeight: 600,
      fontFamily: T.mono, padding: '3px 9px', borderRadius: 999, whiteSpace: 'nowrap',
    }}>{label}</span>
  )
}

export function SevChip({ sev }) {
  const map = { 'SEV-1': T.claret, 'SEV-2': T.amber, 'SEV-3': T.inkSoft }
  const c = map[sev] || T.inkSoft
  return (
    <span style={{
      border: `1.5px solid ${c}`, color: c, fontFamily: T.mono, fontWeight: 600,
      fontSize: 11, padding: '3px 8px', borderRadius: 6, whiteSpace: 'nowrap',
    }}>{sev}</span>
  )
}

// ---------- Promise Ring: the signature element ----------
export function PromiseRing({ value, size = 210 }) {
  const stroke = 14
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const filled = (value / 100) * c
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={T.line} strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={value >= 95 ? T.mint : value >= 92 ? T.brass : T.claret}
          strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={`${filled} ${c - filled}`}
          strokeDashoffset={c / 4}
          style={{ transition: 'stroke-dasharray 900ms ease, stroke 900ms ease' }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 2,
      }}>
        <div style={{ fontFamily: T.mono, fontWeight: 600, fontSize: 42, color: T.ink }}>
          {value.toFixed(1)}<span style={{ fontSize: 20, color: T.inkSoft }}>%</span>
        </div>
        <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: T.inkSoft, fontWeight: 600 }}>
          Perfect orders
        </div>
        <div style={{ fontSize: 10.5, color: T.brass, fontFamily: T.mono }}>target 95.0</div>
      </div>
    </div>
  )
}

export function MiniBar({ label, value, target, unit = '%', invert = false }) {
  const ok = invert ? value <= target : value >= target
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span style={{ fontSize: 13, color: T.ink, fontWeight: 500 }}>{label}</span>
        <span style={{ fontFamily: T.mono, fontSize: 13, fontWeight: 600, color: ok ? T.mint : T.claret }}>
          {value.toFixed(1)}{unit}
        </span>
      </div>
      <div style={{ height: 6, background: T.line, borderRadius: 3, position: 'relative' }}>
        <div style={{
          height: 6, borderRadius: 3,
          width: `${Math.min(100, invert ? (value / (target * 2)) * 100 : value)}%`,
          background: ok ? T.mint : T.claret, transition: 'width 800ms ease',
        }} />
        <div style={{
          position: 'absolute', left: `${invert ? 50 : target}%`, top: -3, width: 2, height: 12,
          background: T.ink, opacity: 0.55,
        }} />
      </div>
      <div style={{ fontSize: 10.5, color: T.inkSoft, marginTop: 4, fontFamily: T.mono }}>
        target {target}{unit}{invert ? ' max' : ''}
      </div>
    </div>
  )
}

export function EmptyNote({ children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: T.inkSoft, fontSize: 13 }}>
      <AlertTriangle size={15} /> {children}
    </div>
  )
}

// ---------- Autonomous agent layer ----------
export function AgentBadge({ autoResolved, classification }) {
  const label = autoResolved ? 'AUTO-RESOLVED' : classification === 'novel' ? 'ESCALATED' : 'MONITORING'
  const color = autoResolved ? T.mint : classification === 'novel' ? T.brass : T.inkSoft
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      background: color + '1F', color, fontFamily: T.mono, fontWeight: 700,
      fontSize: 10.5, padding: '3px 9px', borderRadius: 999, whiteSpace: 'nowrap', letterSpacing: '0.04em',
    }}>
      <Bot size={11} strokeWidth={2.4} /> {label}
    </span>
  )
}

export function ReasoningLine({ reasoning, agentAction }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ marginTop: 8 }}>
      <button onClick={() => setOpen(o => !o)} style={{
        display: 'inline-flex', alignItems: 'center', gap: 5, background: 'transparent', border: 'none',
        color: T.brass, fontFamily: T.mono, fontSize: 11, fontWeight: 600, cursor: 'pointer', padding: 0,
      }}>
        <ChevronDown size={13} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 200ms' }} />
        {open ? 'Hide agent reasoning' : 'Why the agent classified this way'}
      </button>
      {open && (
        <div style={{
          marginTop: 7, padding: '10px 12px', background: T.brassSoft, borderRadius: 10,
          fontSize: 12, lineHeight: 1.55, color: T.ink,
        }}>
          <div><strong>Reasoning —</strong> {reasoning}</div>
          <div style={{ marginTop: 6 }}><strong>Action —</strong> {agentAction}</div>
        </div>
      )}
    </div>
  )
}

export function DocumentViewerModal({ docs, onClose }) {
  if (!docs) return null
  const poAmount = docs.poQty * docs.poRate
  const invoiceAmount = docs.invoiceQty * docs.invoiceRate
  const rateVaries = docs.invoiceRate !== docs.poRate
  const qtyVaries = docs.invoiceQty !== docs.poQty || docs.receivedQty !== docs.poQty

  const DocSheet = ({ kind, number, amount, qty, rate, highlight }) => (
    <div style={{
      background: '#FFFFFF', border: `1px solid ${T.line}`, borderRadius: 10,
      padding: '18px 20px', fontFamily: 'Georgia, serif', color: '#222',
      boxShadow: '0 2px 8px rgba(30,43,36,0.08)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '2px solid #222', paddingBottom: 8, marginBottom: 12 }}>
        <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: '0.03em' }}>{kind}</div>
        <div style={{ fontFamily: T.mono, fontSize: 11, color: '#666' }}>{number}</div>
      </div>
      <table style={{ width: '100%', fontSize: 12.5, borderCollapse: 'collapse' }}>
        <tbody>
          <tr><td style={{ padding: '4px 0', color: '#666' }}>Vendor</td><td style={{ padding: '4px 0', textAlign: 'right', fontWeight: 600 }}>{docs.vendor}</td></tr>
          <tr><td style={{ padding: '4px 0', color: '#666' }}>Receiving dock</td><td style={{ padding: '4px 0', textAlign: 'right' }}>{docs.dock}</td></tr>
          <tr><td style={{ padding: '4px 0', color: '#666' }}>Item</td><td style={{ padding: '4px 0', textAlign: 'right' }}>{docs.sku}</td></tr>
          <tr><td style={{ padding: '8px 0 4px', color: '#666', borderTop: '1px solid #ddd' }}>Quantity</td>
            <td style={{ padding: '8px 0 4px', textAlign: 'right', borderTop: '1px solid #ddd', fontWeight: 700, color: highlight === 'qty' ? T.claret : '#222' }}>{qty}</td></tr>
          <tr><td style={{ padding: '4px 0', color: '#666' }}>Rate</td>
            <td style={{ padding: '4px 0', textAlign: 'right', fontWeight: 700, color: highlight === 'rate' ? T.claret : '#222' }}>₹{rate.toLocaleString('en-IN')}</td></tr>
          <tr><td style={{ padding: '4px 0', color: '#666', borderTop: '1px solid #ddd', paddingTop: 8 }}>Amount</td>
            <td style={{ padding: '4px 0', textAlign: 'right', fontWeight: 700, borderTop: '1px solid #ddd', paddingTop: 8 }}>₹{amount.toLocaleString('en-IN')}</td></tr>
        </tbody>
      </table>
    </div>
  )

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(30,43,36,0.55)' }} />
      <div style={{
        position: 'relative', background: T.ivory, borderRadius: 16, padding: 24,
        maxWidth: 720, width: '100%', maxHeight: '85vh', overflowY: 'auto',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Source documents</div>
            <div style={{ fontSize: 11.5, color: T.inkSoft, marginTop: 2 }}>
              Verify against the actual PO and invoice before deciding, not just the agent's summary.
            </div>
          </div>
          <button onClick={onClose} style={{
            background: T.paper, border: `1px solid ${T.line}`, borderRadius: 8, padding: 7, cursor: 'pointer',
          }}><X size={16} color={T.ink} /></button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <DocSheet kind="PURCHASE ORDER" number={docs.po} amount={poAmount} qty={docs.poQty} rate={docs.poRate} />
          <DocSheet kind="VENDOR INVOICE" number={docs.invoice} amount={invoiceAmount} qty={docs.invoiceQty} rate={docs.invoiceRate}
            highlight={rateVaries ? 'rate' : qtyVaries ? 'qty' : null} />
        </div>
        {docs.receivedQty != null && docs.receivedQty !== docs.poQty && (
          <div style={{ marginTop: 12, fontSize: 12, color: T.amber, fontFamily: T.mono }}>
            Physical count at receiving: {docs.receivedQty} units, differs from both PO and invoice quantity above.
          </div>
        )}
        <div style={{ marginTop: 12, fontSize: 11, color: T.inkSoft }}>
          Condition noted at receiving: {docs.condition}
        </div>
      </div>
    </div>
  )
}

export function ApprovalCard({ item, onApprove, onReject, canApprove = true, onOperatorEscalate }) {
  const [docsOpen, setDocsOpen] = useState(false)
  return (
    <div style={{ border: `1.5px solid ${T.brass}`, borderRadius: 12, padding: '14px 16px', background: T.brassSoft + '55' }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <SevChip sev={item.sev} />
        <span style={{ fontWeight: 700, fontSize: 13.5, flex: 1 }}>{item.title}</span>
        <AgentBadge autoResolved={item.autoResolved} classification={item.classification} />
      </div>
      <div style={{ fontSize: 12.5, color: T.inkSoft, marginTop: 7, lineHeight: 1.55 }}>{item.detail}</div>
      {item.owners && (
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 7,
          fontFamily: T.mono, fontSize: 10.5, color: T.brass, fontWeight: 700,
        }}>
          ESCALATED TO · {item.owners}
        </div>
      )}
      <div style={{
        marginTop: 9, padding: '9px 11px', background: T.paper, borderRadius: 8,
        fontSize: 12, lineHeight: 1.55,
      }}>
        <div style={{ fontFamily: T.mono, fontSize: 10.5, color: T.brass, fontWeight: 700, marginBottom: 3 }}>AGENT RECOMMENDS</div>
        {item.agentAction}
      </div>
      {item.docs ? (
        <button onClick={() => setDocsOpen(true)} style={{
          display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 9,
          background: T.paper, border: `1px solid ${T.line}`, borderRadius: 8,
          padding: '6px 12px', fontSize: 12, fontWeight: 600, color: T.ink, cursor: 'pointer',
        }}><FileText size={13} /> View PO & Invoice</button>
      ) : (
        <div style={{ marginTop: 9, fontSize: 11, color: T.inkSoft, fontStyle: 'italic' }}>
          No source document attached, this came from a free-text description, not a linked PO/invoice record.
        </div>
      )}
      <ReasoningLine reasoning={item.reasoning} agentAction={item.agentAction} />
      {docsOpen && <DocumentViewerModal docs={item.docs} onClose={() => setDocsOpen(false)} />}
      {canApprove ? (
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button onClick={() => onApprove(item)} style={{
            display: 'inline-flex', alignItems: 'center', gap: 6, background: T.mint, color: '#fff',
            border: 'none', borderRadius: 8, padding: '7px 14px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer',
          }}><Check size={14} /> Approve</button>
          <button onClick={() => onReject(item)} style={{
            display: 'inline-flex', alignItems: 'center', gap: 6, background: 'transparent', color: T.claret,
            border: `1.5px solid ${T.claret}`, borderRadius: 8, padding: '6px 13px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer',
          }}><XCircle size={14} /> Reject</button>
        </div>
      ) : (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 11, color: T.inkSoft, marginBottom: 6, fontStyle: 'italic' }}>
            Operators flag exceptions for review. Approval authority sits with the manager.
          </div>
          <button onClick={() => onOperatorEscalate && onOperatorEscalate(item)} style={{
            display: 'inline-flex', alignItems: 'center', gap: 6, background: T.green, color: '#F4F1E8',
            border: 'none', borderRadius: 8, padding: '7px 14px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer',
          }}><Bot size={14} /> Escalate to Manager</button>
        </div>
      )}
    </div>
  )
}

export function DecisionLogPanel({ open, onClose, log }) {
  if (!open) return null
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', justifyContent: 'flex-end' }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(30,43,36,0.35)' }} />
      <div style={{
        position: 'relative', width: 420, maxWidth: '92vw', height: '100%', background: T.ivory,
        boxShadow: '-8px 0 24px rgba(30,43,36,0.18)', display: 'flex', flexDirection: 'column',
        animation: 'slideIn 280ms ease',
      }}>
        <div style={{ background: T.green, padding: '16px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ color: '#F4F1E8', fontWeight: 700, fontSize: 15 }}>Decision Log</div>
            <div style={{ color: T.mintBright, fontFamily: T.mono, fontSize: 10.5, marginTop: 2 }}>AUDIT TRAIL · EVERY AGENT DECISION</div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(244,241,232,0.14)', border: 'none', borderRadius: 8, padding: 7, cursor: 'pointer' }}>
            <X size={16} color="#F4F1E8" />
          </button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', display: 'grid', gap: 10 }}>
          {log.map(d => (
            <div key={d.id} style={{ background: T.paper, border: `1px solid ${T.line}`, borderRadius: 10, padding: '11px 13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontFamily: T.mono, fontSize: 10.5, color: T.inkSoft }}>{d.ts}</span>
                <span style={{
                  fontFamily: T.mono, fontSize: 10, fontWeight: 700, color: d.classification === 'known' ? T.mint : T.brass,
                }}>{d.classification.toUpperCase()}</span>
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 600, marginTop: 4 }}>{d.trigger}</div>
              <div style={{ fontSize: 12, color: T.inkSoft, marginTop: 4, lineHeight: 1.5 }}>{d.action}</div>
              <div style={{ fontSize: 11, fontFamily: T.mono, marginTop: 6, color: T.inkSoft }}>
                {d.actor === 'agent' ? '🤖 Agent' : `👤 ${d.actor.split(':')[1]}`} · <span style={{ fontWeight: 600, color: T.ink }}>{d.outcome}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
