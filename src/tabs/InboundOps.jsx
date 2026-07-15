import React, { useState } from 'react'
import { PackageCheck, ChevronDown, ChevronRight, Filter, Clock, Eye } from 'lucide-react'
import { T, GRN_RECORDS, NETWORK_INBOUND_TODAY, NETWORK_INBOUND_BY_DOCK, PAYMENT_CYCLE_TIME } from '../data.js'
import { Card, Eyebrow, AgentBadge, ReasoningLine, ApprovalCard } from '../ui.jsx'

const STATUS_LABEL = {
  CLEAN: 'Clean match', SHORT_RECEIPT: 'Short receipt', PRICE_VARIANCE: 'Price variance',
  QUALITY_HOLD: 'Quality hold', NEW_VENDOR: 'New vendor',
}
const STATUS_COLOR = {
  CLEAN: T.mint, SHORT_RECEIPT: T.amber, PRICE_VARIANCE: T.claret,
  QUALITY_HOLD: T.amber, NEW_VENDOR: T.brass,
}

function money(n) {
  return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 })
}
function crores(n) {
  return '₹' + (n / 10000000).toFixed(2) + ' Cr'
}

function ReceiptRow({ g }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ border: `1px solid ${T.line}`, borderRadius: 12, padding: open ? '13px 15px' : '10px 15px' }}>
      <div
        onClick={() => setOpen(o => !o)}
        style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', cursor: 'pointer' }}
      >
        {open ? <ChevronDown size={15} color={T.inkSoft} /> : <ChevronRight size={15} color={T.inkSoft} />}
        <span style={{
          fontFamily: T.mono, fontSize: 10.5, fontWeight: 700, color: STATUS_COLOR[g.matchStatus],
          background: STATUS_COLOR[g.matchStatus] + '1A', padding: '3px 9px', borderRadius: 999,
        }}>{STATUS_LABEL[g.matchStatus]}</span>
        <span style={{ fontWeight: 700, fontSize: 13.5, flex: 1 }}>{g.sku}</span>
        <span style={{ fontSize: 11.5, color: T.inkSoft }}>{g.vendor}</span>
        <span style={{ fontFamily: T.mono, fontSize: 10.5, color: T.inkSoft }}>{g.dock}</span>
        <span style={{ fontFamily: T.mono, fontSize: 10.5, color: T.inkSoft }}>{g.receivedAt}</span>
        <AgentBadge autoResolved={g.autoResolved} classification={g.classification} />
      </div>

      {open && (
        <>
          <div style={{ fontSize: 12, color: T.inkSoft, marginTop: 8, marginLeft: 25 }}>
            {g.dock} dock, received {g.receivedAt} · {g.id} · {g.po} · {g.invoice}
          </div>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginTop: 10, marginLeft: 25,
            background: T.ivory, borderRadius: 9, padding: '9px 11px', fontSize: 12,
          }}>
            <div>
              <div style={{ fontFamily: T.mono, fontSize: 10, color: T.inkSoft }}>PO QTY / RATE</div>
              <div style={{ fontWeight: 600 }}>{g.poQty} @ {money(g.poRate)}</div>
            </div>
            <div>
              <div style={{ fontFamily: T.mono, fontSize: 10, color: T.inkSoft }}>RECEIVED QTY</div>
              <div style={{ fontWeight: 600, color: g.receivedQty !== g.poQty ? T.amber : T.ink }}>{g.receivedQty}</div>
            </div>
            <div>
              <div style={{ fontFamily: T.mono, fontSize: 10, color: T.inkSoft }}>INVOICE QTY / RATE</div>
              <div style={{ fontWeight: 600, color: g.invoiceRate !== g.poRate ? T.claret : T.ink }}>{g.invoiceQty} @ {money(g.invoiceRate)}</div>
            </div>
            <div>
              <div style={{ fontFamily: T.mono, fontSize: 10, color: T.inkSoft }}>CONDITION</div>
              <div style={{ fontWeight: 600 }}>{g.condition}</div>
            </div>
          </div>
          {/* Quantity reconciliation, computed from structured fields, not just prose, so the
              numbers here can never drift out of sync with what the agent's action text claims. */}
          {(g.damagedQty != null || g.receivedQty !== g.poQty) && (
            <div style={{ marginLeft: 25, marginTop: 8, padding: '9px 11px', background: T.brassSoft, borderRadius: 8, fontSize: 12 }}>
              <div style={{ fontFamily: T.mono, fontSize: 10, color: T.brass, fontWeight: 700, marginBottom: 4 }}>QUANTITY RECONCILIATION</div>
              {g.damagedQty != null ? (
                <div>
                  Received {g.receivedQty} units = <strong style={{ color: T.mint }}>{g.goodQty} good</strong>
                  {' '}+ <strong style={{ color: T.claret }}>{g.damagedQty} damaged</strong>, only the {g.goodQty}-unit good portion clears for payment.
                </div>
              ) : (
                <div>
                  PO {g.poQty} → Received {g.receivedQty}, {g.receivedQty < g.poQty ? (
                    <><strong style={{ color: T.amber }}>short by {g.poQty - g.receivedQty} units</strong> ({(((g.poQty - g.receivedQty) / g.poQty) * 100).toFixed(1)}%)</>
                  ) : (
                    <><strong style={{ color: T.brass }}>excess of {g.receivedQty - g.poQty} units</strong></>
                  )}, invoice adjusted to {g.receivedQty} for payment.
                </div>
              )}
            </div>
          )}
          <div style={{ marginLeft: 25 }}>
            <ReasoningLine reasoning={g.reasoning} agentAction={g.agentAction} />
          </div>
        </>
      )}
    </div>
  )
}

export default function InboundOpsTab({ inboundApprovals, onApprove, onReject, canApprove, onOperatorEscalate }) {
  const [dockFilter, setDockFilter] = useState('ALL')
  const [showAutoDetail, setShowAutoDetail] = useState(false)
  const docks = ['ALL', ...new Set(GRN_RECORDS.map(g => g.dock))]

  const filtered = dockFilter === 'ALL' ? GRN_RECORDS : GRN_RECORDS.filter(g => g.dock === dockFilter)
  const clean = filtered.filter(g => g.matchStatus === 'CLEAN').length
  const autoResolved = filtered.filter(g => g.autoResolved).length
  const needsHuman = filtered.length - autoResolved
  const totalValue = filtered.reduce((s, g) => s + g.invoiceQty * g.invoiceRate, 0)
  const heldValue = filtered.filter(g => g.classification === 'novel')
    .reduce((s, g) => s + g.invoiceQty * g.invoiceRate, 0)

  const autoItems = filtered.filter(g => g.autoResolved)
  // Triage rule: at 500+ receipts a day, the decision queue can't be arrival order, it has to be
  // ranked by what actually matters to the reviewer. Financial exposure first, since that's what
  // a human should look at before anything else, this is the rule that scales past 5 sample cases.
  const humanItems = filtered.filter(g => !g.autoResolved)
    .sort((a, b) => (b.invoiceQty * b.invoiceRate) - (a.invoiceQty * a.invoiceRate))

  // The banner reflects whatever's actually selected, not a flat network constant sitting
  // under a dock-specific filter, that mismatch is confusing and was worth fixing.
  const bannerStats = dockFilter === 'ALL'
    ? { label: 'NETWORK-WIDE, TODAY', receipts: NETWORK_INBOUND_TODAY.totalReceiptsNetwork, value: NETWORK_INBOUND_TODAY.totalValueNetwork, share: NETWORK_INBOUND_TODAY.autoResolvedShare }
    : { label: dockFilter.toUpperCase() + ', TODAY', receipts: NETWORK_INBOUND_BY_DOCK[dockFilter].receipts, value: NETWORK_INBOUND_BY_DOCK[dockFilter].valueINR, share: NETWORK_INBOUND_BY_DOCK[dockFilter].autoResolvedShare }
  // Derived, not fabricated: whatever share isn't auto-resolved, applied to the same real total
  // value above. This is the number that actually matters to a CFO at scale, small per-line
  // amounts add up fast across a national network.
  bannerStats.heldValue = bannerStats.value * (1 - bannerStats.share)

  // Payment Cycle Time reacts to how many novel-pattern items are actually sitting open right now,
  // this is the KPI a finance/AP leader would watch, and it visibly moves as approvals clear or pile up.
  const openPendingCount = inboundApprovals.filter(p => GRN_RECORDS.some(g => g.id === p.id)).length
  const currentCycleHours = PAYMENT_CYCLE_TIME.baselineHours + openPendingCount * PAYMENT_CYCLE_TIME.hoursPerPendingItem
  const atRisk = currentCycleHours > PAYMENT_CYCLE_TIME.targetHours

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ fontFamily: T.mono, fontSize: 11, color: T.inkSoft }}>
          Showing receipts for {dockFilter === 'ALL' ? 'all docks' : dockFilter} · as of {GRN_RECORDS[GRN_RECORDS.length - 1].receivedAt}
        </div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Filter size={13} color={T.inkSoft} />
          <select
            value={dockFilter}
            onChange={e => setDockFilter(e.target.value)}
            style={{
              fontFamily: T.mono, fontSize: 11.5, background: T.paper, border: `1px solid ${T.line}`,
              borderRadius: 8, padding: '5px 9px', color: T.ink, cursor: 'pointer',
            }}>
            {docks.map(d => <option key={d} value={d}>{d === 'ALL' ? 'All docks' : d}</option>)}
          </select>
        </div>
      </div>

      <Card style={{ background: T.green, border: 'none' }}>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: T.mono, fontSize: 10, color: T.mintBright }}>{bannerStats.label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#F4F1E8', fontFamily: T.serif }}>
              {bannerStats.receipts.toLocaleString('en-IN')} receipts
            </div>
          </div>
          <div>
            <div style={{ fontFamily: T.mono, fontSize: 10, color: T.mintBright }}>TOTAL VALUE PROCESSED</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#F4F1E8', fontFamily: T.serif }}>
              {crores(bannerStats.value)}
            </div>
          </div>
          <div>
            <div style={{ fontFamily: T.mono, fontSize: 10, color: T.mintBright }}>AUTO-RESOLVED BY SENTINEL OPS{dockFilter === 'ALL' ? ', NETWORK-WIDE' : ''}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontFamily: T.mono, fontSize: 14, color: 'rgba(244,241,232,0.5)', textDecoration: 'line-through' }}>0%</span>
              <span style={{ fontFamily: T.mono, fontSize: 14, color: 'rgba(244,241,232,0.6)' }}>→</span>
              <span style={{ fontSize: 22, fontWeight: 700, color: '#F4F1E8', fontFamily: T.serif }}>{(bannerStats.share * 100).toFixed(0)}%</span>
            </div>
            <div style={{ fontSize: 10.5, color: T.mintBright, marginTop: 2 }}>before automation, every receipt needed a manual review</div>
          </div>
          <div>
            <div style={{ fontFamily: T.mono, fontSize: 10, color: T.mintBright }}>PAYMENT VALUE UNDER REVIEW{dockFilter === 'ALL' ? ', NETWORK-WIDE' : ''}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#F4F1E8', fontFamily: T.serif }}>
              {bannerStats.heldValue >= 10000000 ? crores(bannerStats.heldValue) : '₹' + (bannerStats.heldValue / 100000).toFixed(1) + ' L'}
            </div>
            <div style={{ fontSize: 10.5, color: T.mintBright, marginTop: 2 }}>held until a human decides, not released blind</div>
          </div>
          <div style={{ marginLeft: 'auto', fontSize: 11, color: T.mintBright, maxWidth: 260, lineHeight: 1.5 }}>
            The detailed cards below are today's sample requiring a closer look, not the full {dockFilter === 'ALL' ? 'network' : dockFilter} list.
          </div>
        </div>
      </Card>

      <Card style={{ border: `1.5px solid ${atRisk ? T.claret : T.mint}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Clock size={16} color={atRisk ? T.claret : T.mint} />
          <div style={{ flex: 1 }}>
            <Eyebrow color={atRisk ? T.claret : T.mint}>Payment Cycle Time — the KPI approvals move</Eyebrow>
            <div style={{ fontSize: 11.5, color: T.inkSoft, marginTop: 2 }}>
              Target {PAYMENT_CYCLE_TIME.targetHours}h from receipt to payment clearance. Every open novel-pattern item adds
              ~{PAYMENT_CYCLE_TIME.hoursPerPendingItem}h to the network average, since payment can't clear until a human decides.
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 26, fontWeight: 700, fontFamily: T.serif, color: atRisk ? T.claret : T.mint }}>
              {currentCycleHours}h
            </div>
            <div style={{ fontFamily: T.mono, fontSize: 10.5, color: T.inkSoft }}>
              {openPendingCount} pending {openPendingCount === 1 ? 'item' : 'items'} · target {PAYMENT_CYCLE_TIME.targetHours}h
            </div>
          </div>
        </div>
      </Card>

      <div style={{
        fontSize: 12, color: T.inkSoft, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap',
      }}>
        <span style={{ fontFamily: T.mono, fontSize: 10, color: T.inkSoft }}>DRILL-DOWN SAMPLE ·</span>
        {filtered.length} receipt{filtered.length !== 1 ? 's' : ''} shown below, {autoResolved} auto-resolved,
        {' '}{needsHuman} need{needsHuman === 1 ? 's' : ''} a decision ({money(heldValue)} of {money(totalValue)}).
        Full-scale figures are in the banner above.
      </div>

      {humanItems.length > 0 && (
        <Card>
          <Eyebrow color={T.brass}>Needs your decision, ranked by financial exposure</Eyebrow>
          <div style={{ fontSize: 11.5, color: T.inkSoft, marginTop: 4 }}>
            This is the actual triage rule, not arrival order. At national scale this queue holds
            every item needing a decision, roughly 14% of daily volume, sorted so the highest-value
            exception is always on top. Approve from here, or the Command tab, both feed the same
            Decision Log and both move Payment Cycle Time above.
          </div>
          <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
            {humanItems.map(g => {
              const pending = inboundApprovals.find(p => p.id === g.id)
              if (!pending) {
                return (
                  <div key={g.id} style={{ border: `1px solid ${T.line}`, borderRadius: 12, padding: '12px 14px', opacity: 0.6 }}>
                    <span style={{ fontWeight: 700, fontSize: 13 }}>{g.sku}</span>
                    <span style={{ fontSize: 12, color: T.inkSoft, marginLeft: 8 }}>— already actioned, see Decision Log</span>
                  </div>
                )
              }
              return <ApprovalCard key={g.id} item={pending} onApprove={onApprove} onReject={onReject} canApprove={canApprove} onOperatorEscalate={onOperatorEscalate} />
            })}
          </div>
        </Card>
      )}

      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <PackageCheck size={16} color={T.green} />
          <Eyebrow>Goods receipt — PO / GRN / Invoice three-way match</Eyebrow>
        </div>
        <div style={{ fontSize: 11.5, color: T.inkSoft, marginTop: 4 }}>
          At scale, this is the actual rule: clean and auto-resolved receipts never get an individual
          row, nobody scrolls a feed of hundreds of things that didn't need them. They roll up into
          one line below, searchable and auditable, but not rendered one by one. Only the items above
          that genuinely need a decision earn a card.
        </div>

        {autoItems.length > 0 && (
          <>
            <div style={{
              marginTop: 12, padding: '11px 14px', background: T.ivory, borderRadius: 10,
              display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap',
            }}>
              <AgentBadge autoResolved classification="known" />
              <span style={{ fontSize: 12.5 }}>
                <strong>{autoItems.length}</strong> receipt{autoItems.length !== 1 ? 's' : ''} auto-resolved in this sample,
                {' '}{money(autoItems.reduce((s, g) => s + g.invoiceQty * g.invoiceRate, 0))} cleared without a human.
              </span>
              <button onClick={() => setShowAutoDetail(s => !s)} style={{
                display: 'inline-flex', alignItems: 'center', gap: 5, marginLeft: 'auto',
                background: 'transparent', border: 'none', fontFamily: T.mono, fontSize: 11,
                color: T.brass, fontWeight: 700, cursor: 'pointer',
              }}>
                <Eye size={12} /> {showAutoDetail ? 'hide examples' : 'see what one looks like'}
              </button>
            </div>
            {showAutoDetail && (
              <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
                {autoItems.map(g => <ReceiptRow key={g.id} g={g} />)}
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  )
}
