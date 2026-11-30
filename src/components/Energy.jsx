import { duration } from '../lib/format'
import { brl, tariffComparison, tariffFmt } from '../lib/tariff'

function MonthColumn({ m, tag }) {
  const max = m.without
  return (
    <div className="energy-month">
      <div className="energy-month-head">
        <strong>{m.name}</strong>
        <span className="muted">{tag}</span>
      </div>
      <span className={`flag-chip tone-${m.flag.tone}`}>{m.flag.label}</span>
      <div className="energy-tariff">{tariffFmt(m.tariff)}</div>

      <div className="energy-bars">
        <div className="energy-bar-row">
          <span>Sem automação</span>
          <div className="energy-bar"><i style={{ width: '100%' }} className="bar-without" /></div>
          <span className="energy-num">{brl(m.without)}</span>
        </div>
        <div className="energy-bar-row">
          <span>Com automação</span>
          <div className="energy-bar"><i style={{ width: `${(m.withAuto / max) * 100}%` }} className="bar-with" /></div>
          <span className="energy-num">{brl(m.withAuto)}</span>
        </div>
      </div>

      <div className="energy-saved">
        Economia: <strong>{brl(m.saved)}</strong>
      </div>
    </div>
  )
}

export default function EnergyCard({ status }) {
  const c = tariffComparison()
  const up = c.tariffChange >= 0
  const litMs = status?.lamps?.reduce((sum, l) => sum + (l.todayMs ?? 0), 0) ?? 0

  return (
    <section className="card">
      <header className="card-head">
        <span className="card-icon sun">⚡</span>
        <div className="card-title">
          <h2>Economia de energia</h2>
          <p className="muted">Tarifa com bandeiras da ANEEL · valores ilustrativos</p>
        </div>
      </header>

      <div className="energy-highlight">
        <div>
          <span className="tile-label">Tarifa deste mês</span>
          <span className={`energy-change ${up ? 'up' : 'down'}`}>
            {up ? '▲' : '▼'} {Math.abs(c.tariffChange).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%
          </span>
          <span className="muted small-text">em relação a {c.previous.name.toLowerCase()}</span>
        </div>
        <div>
          <span className="tile-label">A automação de luz economiza</span>
          <span className="energy-big">{c.savedKwh} kWh/mês</span>
          <span className="muted small-text">
            {Math.round(c.savedPct)}% a menos na iluminação · {brl(c.current.saved)} neste mês
          </span>
        </div>
        <div>
          <span className="tile-label">Luzes da maquete hoje</span>
          <span className="energy-big">{duration(litMs)}</span>
          <span className="muted small-text">somando as 3 luzes acesas</span>
        </div>
      </div>

      <div className="energy-months">
        <MonthColumn m={c.previous} tag="mês passado" />
        <MonthColumn m={c.current} tag="este mês" />
      </div>

      <p className="muted small-text">
        Com a bandeira mais cara, cada kWh economizado vale mais: a mesma automação poupa{' '}
        {brl(c.current.saved - c.previous.saved)} a mais neste mês do que no mês passado.
      </p>
    </section>
  )
}
