import type { SupabaseClient } from '@supabase/supabase-js'
import { ANNUAL_MONTHS, PRESS_MAIL_ADDON_FEE, pressMailIncluded, BETA_MONTHS, EXTRA_AI_FEE, EXTRA_OUTLET_FEES, EXTRA_PLAN_LABEL, PREMIUM_INCLUDED_EXTRA, extraOutletFee, extraPlanOf, SETUP_FEE, addMonth, annualPrice, betaRateFor, planById } from './pricing'
import { invoiceTotals, type InvoiceItem } from './support'
import { paymentDbSecret } from './toss'
import { notifyInvoiceDunning, notifyInvoiceIssued } from './invoice-mail'

// 매월 자동 청구서 (supabase/billing-auto.sql). 금액은 모두 최종 금액 (한국 부가세 없음)
//   매월 1일 발행 · 5일 납부 · 10일까지 유예. 1년 결제는 시작 월부터 12개월마다 한 번(11개월 값)
//   항목: 요금제 이용료(베타 반값) · 추가 매체 · 지난달 AI 추가 사용(100회마다) · 세팅비(처음 한 번)

export type BillingChild = { outlet_id: string; name: string; over_count: number; plan?: string | null; press_addon?: boolean; press_addon_since?: string | null; press_addon_free_through?: string | null }
export type BillingTarget = {
  outlet_id: string
  name: string
  plan: string | null
  press_addon?: boolean // 보도자료 메일 자동 수신 부가 서비스 (press-email-addon.sql)
  press_addon_since?: string | null // 부가 서비스를 켠 날 'YYYY-MM-DD' (켠 달의 남은 일수는 일할로 다음 청구서에)
  press_addon_free_through?: string | null // 부가 서비스 무료 제공의 마지막 청구 월 'YYYY-MM' (이 월 청구서까지 부가 서비스 금액만큼 할인 줄이 붙는다)
  cycle: 'monthly' | 'annual'
  beta: boolean
  start_month: string | null
  setup_fee_pending: boolean
  custom_monthly: number | null
  has_invoice: boolean
  over_count: number
  autopay: { card_company: string | null; card_number: string | null } | null
  children: BillingChild[]
}

// 매월 1일 발행 · 5일 납부 기한 · 5일 유예(10일까지) · 11일부터 편집국 이용 제한 (billing-dunning.sql 의 billing_grace_days 와 같게)
export const DUE_DAY = 5
export const GRACE_DAYS = 5

const ym = (d: string) => Number(d.slice(0, 4)) * 12 + Number(d.slice(5, 7)) - 1
const label = (n: number) => `${Math.floor(n / 12)}년 ${(n % 12) + 1}월`
const label2ym = (n: number) => `${Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, '0')}`
const aiQty = (over: number) => Math.ceil(over / 100)

// 한국 날짜 'YYYY-MM-DD'
export function kstToday() {
  return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10)
}

// 예약 작업이 만들 청구서의 월: 그달 마지막 날(한국)이면 다음 달 청구서를 미리 만들어 “내일 결제 예정” 안내를 보내고, 아닌 날은 이번 달(못 만든 것 보충)
export function billingMonthNow(today = kstToday()) {
  const tomorrow = new Date(Date.parse(`${today}T00:00:00Z`) + 864e5).toISOString().slice(0, 10)
  return tomorrow.slice(0, 7) !== today.slice(0, 7) ? tomorrow.slice(0, 7) : today.slice(0, 7)
}

// 이번 청구서에 들어갈 항목. month = 'YYYY-MM'
export function billingItems(t: BillingTarget, month: string) {
  const items: InvoiceItem[] = []
  const m = ym(`${month}-01`)
  const prev = label(m - 1)
  const plan = planById(t.plan)
  const monthly = t.custom_monthly ?? plan?.monthly ?? null
  const planName = t.custom_monthly != null ? '이용료' : plan ? `${plan.name} 요금제` : null
  // 맞춤 금액은 그대로, 요금제 금액에만 베타 반값 (첫 청구 월부터 3개월분, 그다음 정상가). 첫 청구 월이 없으면 반값 없음
  const beta = t.beta && t.custom_monthly == null
  const start = t.start_month ? t.start_month.slice(0, 7) : null
  const rate = betaRateFor(month, beta, start)
  const betaTag = rate < 1 ? ', 베타 반값' : ''
  // 1년 결제는 12개월 중 첫 3개월분만 반값
  const annualBeta = beta && start && month < addMonth(start, BETA_MONTHS) ? `, 첫 ${BETA_MONTHS}개월 베타 반값` : ''

  const annual = t.cycle === 'annual'
  // 1년 결제: 시작 월에서 12개월마다만 이용료를 청구 (시작 월이 없으면 이용료는 넣지 않는다)
  const billPlan = !annual || (t.start_month != null && (m - ym(t.start_month)) % 12 === 0 && m >= ym(t.start_month))
  if (billPlan) {
    if (monthly != null && planName) {
      // 베타 반값이 걸린 청구서는 정가 줄 아래에 할인 줄(마이너스)을 따로 둔다 (고객이 얼마를 할인받았는지 바로 보이게)
      if (annual) {
        const price = annualPrice(monthly, month, beta, start)
        const regular = annualPrice(monthly, month, false, start)
        const off = regular - price
        items.push({ name: `IM 뉴스룸 ${planName} 1년 (${label(m)}~${label(m + 11)}, ${ANNUAL_MONTHS}개월 값)`, qty: 1, unit_price: off > 0 ? regular : price })
        if (off > 0) items.push({ name: `베타 반값 할인 (첫 ${BETA_MONTHS}개월분)`, qty: 1, unit_price: -off })
      } else {
        const price = Math.round(monthly * rate)
        const off = monthly - price
        items.push({ name: `IM 뉴스룸 ${planName} (${label(m)})`, qty: 1, unit_price: off > 0 ? monthly : price })
        if (off > 0) items.push({ name: `베타 반값 할인 (${Math.round((1 - rate) * 100)}%)`, qty: 1, unit_price: -off })
      }
    }
    // 매체 추가는 프리미엄 전용: 추가 매체 1개 포함, 그다음부터 매체마다 (맞춤 금액이면 포함 없이 모두 청구)
    const included = t.plan === 'premium' && t.custom_monthly == null ? PREMIUM_INCLUDED_EXTRA : 0
    // 추가 매체는 요금제(사양)에 따라 금액이 다르다 (베이직 9만 · 스탠다드 11만 · 프리미엄 15만).
    //   프리미엄에 포함된 추가 매체는 베이직 사양까지만 포함이라, 더 높은 사양이면 베이직 금액과의 차액만 청구한다
    const mult = annual ? ANNUAL_MONTHS : 1
    const when = annual ? ` (1년, ${ANNUAL_MONTHS}개월 값)` : ''
    t.children.forEach((c, i) => {
      const kind = extraPlanOf(c.plan)
      const fee = i < included ? extraOutletFee(c.plan) - EXTRA_OUTLET_FEES.basic : extraOutletFee(c.plan)
      if (fee <= 0) return
      const spec = kind === 'basic' ? '' : ` ${EXTRA_PLAN_LABEL[kind]} 사양${i < included ? ' 차액' : ''}`
      items.push({ name: `추가 매체 · ${c.name}${spec}${when}`, qty: 1, unit_price: fee * mult })
    })
  }

  // 부가 서비스: 보도자료 메일 자동 수신 (켜 둔 매체마다 매월. 1년 결제 고객사도 매월 따로 청구한다. 프리미엄·엔터프라이즈는 요금제에 포함이라 청구하지 않는다)
  //   켠 달은 켠 날부터 말일까지 일할로 계산해 다음 달 청구서에 함께 넣는다
  //   무료로 약속한 기간(press_addon_free_through, 청구 월 기준)에는 정가 줄은 그대로 두고 같은 금액의 할인 줄(마이너스)을 붙인다 (고객이 얼마를 무료로 받았는지 바로 보이게)
  ;[{ name: t.name, plan: t.plan, on: t.press_addon, since: t.press_addon_since, free: t.press_addon_free_through }, ...t.children.map((c) => ({ name: c.name, plan: c.plan ?? null, on: c.press_addon, since: c.press_addon_since, free: c.press_addon_free_through }))].forEach((o, i) => {
    if (!o.on || pressMailIncluded(o.plan)) return
    const who = i === 0 ? '' : ` · ${o.name}`
    const isFree = !!o.free && month <= o.free
    if (o.since && o.since.slice(0, 7) === label2ym(m - 1)) {
      const days = new Date(Number(o.since.slice(0, 4)), Number(o.since.slice(5, 7)), 0).getDate()
      const used = days - Number(o.since.slice(8, 10)) + 1
      const part = Math.round((PRESS_MAIL_ADDON_FEE * used) / days)
      items.push({ name: `부가 서비스 · 보도자료 메일 자동 수신${who} (${prev} ${o.since.slice(8, 10).replace(/^0/, '')}일~말일 ${used}일, 일할)`, qty: 1, unit_price: part })
      if (isFree) items.push({ name: `부가 서비스 무료 제공 할인${who} (${prev} 일할분)`, qty: 1, unit_price: -part })
    }
    items.push({ name: `부가 서비스 · 보도자료 메일 자동 수신${who} (${label(m)})`, qty: 1, unit_price: PRESS_MAIL_ADDON_FEE })
    if (isFree) items.push({ name: `부가 서비스 무료 제공 할인${who} (${o.free!.slice(0, 4)}년 ${Number(o.free!.slice(5, 7))}월 청구분까지)`, qty: 1, unit_price: -PRESS_MAIL_ADDON_FEE })
  })

  // 지난달 AI 추가 사용 (한도를 넘겨 쓴 횟수, 100회마다). 본 매체와 추가 매체가 넘긴 횟수를 합쳐 한 번에 센다
  const over = t.over_count + t.children.reduce((n, c) => n + c.over_count, 0)
  if (over > 0) items.push({ name: `AI 추가 사용${t.children.length ? ' (추가 매체 포함)' : ''} (${prev} ${over.toLocaleString('ko-KR')}회, 100회마다)`, qty: aiQty(over), unit_price: EXTRA_AI_FEE })

  const setup = t.setup_fee_pending
  if (setup) items.push({ name: '세팅비 (처음 한 번)', qty: 1, unit_price: SETUP_FEE })
  return { items, totals: invoiceTotals(items), clearSetup: setup }
}

// 납부 기한: 그달 5일. 5일이 얼마 안 남았거나 지났으면(늦게 발행한 경우) 오늘부터 4일 뒤
export function dueDate(month: string, today = kstToday()) {
  const due = `${month}-${String(DUE_DAY).padStart(2, '0')}`
  const minDue = new Date(Date.parse(`${today}T00:00:00Z`) + 4 * 864e5).toISOString().slice(0, 10)
  return due >= minDue ? due : minDue
}

// 이용 제한이 시작되는 날 (납부 기한 + 유예 기간 다음 날)
export function holdFrom(due: string) {
  return new Date(Date.parse(`${due}T00:00:00Z`) + (GRACE_DAYS + 1) * 864e5).toISOString().slice(0, 10)
}

// 매일 예약 작업: 유예가 지난 매체 이용 제한(결제하면 바로 풀림), 미납·제한 안내 메일 (billing-dunning.sql)
export async function runDunning(supabase: SupabaseClient, origin: string) {
  const { data, error } = await supabase.rpc('billing_dunning', { secret: paymentDbSecret() })
  if (error) return { error: error.message, overdue: 0, hold: 0 }
  const rows = (data ?? []) as { invoice_id: string; outlet_name: string; month: string; total: number; due_date: string; stage: 'overdue' | 'hold'; autopay: boolean }[]
  let overdue = 0
  let hold = 0
  for (const r of rows) {
    // 자동결제 매체는 유예 기간 안에 카드로 다시 결제를 시도하므로 미납 안내는 보내지 않는다 (제한 안내는 보낸다)
    if (r.stage === 'overdue' && r.autopay) continue
    await notifyInvoiceDunning(supabase, { id: r.invoice_id, outletName: r.outlet_name, month: r.month, total: Number(r.total), dueDate: r.due_date, stage: r.stage, origin })
    if (r.stage === 'hold') hold++
    else overdue++
  }
  return { error: null as string | null, overdue, hold }
}

export async function billingTargets(supabase: SupabaseClient, month: string) {
  const { data, error } = await supabase.rpc('billing_targets', { secret: paymentDbSecret(), p_month: `${month}-01` })
  if (error) throw new Error(error.message)
  return (data ?? []) as BillingTarget[]
}

// 이번 달 청구서 만들기 (이미 있는 매체는 건너뛴다). 만든 청구서마다 안내 메일
//   deadline(시각, ms)을 넘기면 멈추고 남은 매체 수를 pending 으로 돌려준다 → 예약 작업이 몇 분 뒤 다시 불러 이어서 만든다
export async function runBilling(supabase: SupabaseClient, month: string, origin: string, deadline = Number.POSITIVE_INFINITY) {
  const targets = await billingTargets(supabase, month)
  const created: { outlet: string; id: string; total: number }[] = []
  const skipped: { outlet: string; reason: string }[] = []
  let pending = 0
  for (const t of targets) {
    if (Date.now() > deadline) { if (!t.has_invoice) pending++; continue }
    if (t.has_invoice) { skipped.push({ outlet: t.name, reason: '이번 달 청구서가 이미 있음' }); continue }
    const { items, totals, clearSetup } = billingItems(t, month)
    if (!items.length || totals.total <= 0) { skipped.push({ outlet: t.name, reason: '청구할 항목 없음' }); continue }
    // 자동결제를 등록한 매체는 그 달 1일 오전 10시에 결제 (말일에 발행해 전날 안내), 아닌 매체는 그달 5일까지 직접 결제
    const due = t.autopay ? `${month}-01` : dueDate(month)
    const { data: id, error } = await supabase.rpc('billing_create', {
      secret: paymentDbSecret(), o: t.outlet_id, p_month: `${month}-01`, p_items: items,
      p_supply: totals.supply, p_vat: totals.vat, p_total: totals.total, p_due: due,
      p_memo: '매월 자동으로 발행된 청구서입니다. 해외 법인(미국) 공급이라 한국 부가세가 없습니다.', p_clear_setup: clearSetup,
    })
    if (error) { skipped.push({ outlet: t.name, reason: error.message }); continue }
    if (!id) { skipped.push({ outlet: t.name, reason: '이번 달 청구서가 이미 있음' }); continue }
    created.push({ outlet: t.name, id: id as string, total: totals.total })
    await notifyInvoiceIssued(supabase, {
      id: id as string, outletName: t.name, month: `${month}-01`, total: totals.total, dueDate: due,
      createdAt: new Date().toISOString(), autopay: t.autopay, origin, items,
    })
  }
  return { created, skipped, pending }
}
