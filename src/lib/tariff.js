// Dados FICTÍCIOS de tarifa de energia, no formato das bandeiras tarifárias da ANEEL.
// Servem só para ilustrar a economia da automação de luz na apresentação.
// Para mudar os números, edite só este arquivo.

// Adicional de cada bandeira, em R$ por kWh (a ANEEL divulga em R$ por 100 kWh)
export const FLAGS = {
  verde: { label: 'Bandeira verde', extra: 0, tone: 'ok' },
  amarela: { label: 'Bandeira amarela', extra: 0.01885, tone: 'warn' },
  vermelha1: { label: 'Bandeira vermelha 1', extra: 0.04463, tone: 'bad' },
  vermelha2: { label: 'Bandeira vermelha 2', extra: 0.07877, tone: 'bad' },
}

// Tarifa base da distribuidora (TE + TUSD com impostos), em R$/kWh
export const BASE_TARIFF = 0.789

// Bandeira do mês passado e deste mês
export const PREVIOUS_FLAG = 'verde'
export const CURRENT_FLAG = 'amarela'

// Consumo mensal estimado só da iluminação de uma casa (kWh)
export const LIGHTING_KWH_WITHOUT_AUTOMATION = 48 // luzes esquecidas acesas de dia
export const LIGHTING_KWH_WITH_AUTOMATION = 34 // automação apaga quando está claro

function monthName(offset) {
  const d = new Date()
  d.setDate(1)
  d.setMonth(d.getMonth() + offset)
  const name = d.toLocaleDateString('pt-BR', { month: 'long' })
  return name.charAt(0).toUpperCase() + name.slice(1)
}

function month(offset, flagKey) {
  const flag = FLAGS[flagKey]
  const tariff = BASE_TARIFF + flag.extra
  const without = LIGHTING_KWH_WITHOUT_AUTOMATION * tariff
  const withAuto = LIGHTING_KWH_WITH_AUTOMATION * tariff
  return { name: monthName(offset), flag, tariff, without, withAuto, saved: without - withAuto }
}

export function tariffComparison() {
  const previous = month(-1, PREVIOUS_FLAG)
  const current = month(0, CURRENT_FLAG)
  return {
    previous,
    current,
    tariffChange: (current.tariff / previous.tariff - 1) * 100,
    savedKwh: LIGHTING_KWH_WITHOUT_AUTOMATION - LIGHTING_KWH_WITH_AUTOMATION,
    savedPct: (1 - LIGHTING_KWH_WITH_AUTOMATION / LIGHTING_KWH_WITHOUT_AUTOMATION) * 100,
  }
}

export const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const tariffFmt = (v) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 4, maximumFractionDigits: 4 })}/kWh`
