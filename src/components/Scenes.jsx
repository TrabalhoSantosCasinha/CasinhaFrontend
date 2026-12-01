import { useState } from 'react'
import { COMMAND_LABEL } from '../lib/format'

const TARGET = { on: 'on', off: 'off', open: 'open', close: 'closed', extend: 'extended', retract: 'retracted' }
const ICONS = ['⭐', '🎉', '🎬', '📚', '🍽️', '🛋️', '💤', '🧘', '🎮', '🧹', '🌇', '❤️']
const OPTIONS = {
  lamp: ['on', 'off', 'none'],
  window: ['open', 'close', 'none'],
  clothesline: ['extend', 'retract', 'none'],
}

function deviceLabel(key, status) {
  if (key.startsWith('lamp')) return status?.lamps.find((l) => l.key === key)?.name ?? key
  return key === 'window' ? 'janela' : 'varal'
}

function currentState(key, status) {
  if (!status) return null
  if (key.startsWith('lamp')) return status.lamps.find((l) => l.key === key)?.state
  return status[key]?.state
}

function emptyDraft() {
  return {
    name: '',
    icon: ICONS[0],
    actions: { lamp1: 'none', lamp2: 'none', lamp3: 'none', window: 'none', clothesline: 'none' },
  }
}

function draftFrom(scene) {
  const d = emptyDraft()
  d.name = scene.name
  d.icon = scene.icon
  for (const [k, c] of scene.actions) d.actions[k] = c
  return d
}

function SceneEditor({ initial, status, onCancel, onSave, onDelete }) {
  const [draft, setDraft] = useState(() => (initial ? draftFrom(initial) : emptyDraft()))
  const [saving, setSaving] = useState(false)
  const rows = [
    ...[1, 2, 3].map((n) => ({ key: `lamp${n}`, label: `💡 ${deviceLabel(`lamp${n}`, status)}`, kind: 'lamp' })),
    { key: 'window', label: '🪟 Janela', kind: 'window' },
    { key: 'clothesline', label: '👕 Varal', kind: 'clothesline' },
  ]
  const chosen = Object.values(draft.actions).filter((v) => v !== 'none').length
  const valid = draft.name.trim() && chosen > 0

  const submit = async (e) => {
    e.preventDefault()
    if (!valid) return
    setSaving(true)
    const ok = await onSave(draft)
    setSaving(false)
    if (ok) onCancel()
  }

  return (
    <form className="scene-editor" onSubmit={submit}>
      <h3>{initial ? `Editar cena “${initial.name}”` : 'Nova cena'}</h3>
      <label className="scene-editor-name">
        <span>Nome</span>
        <input
          value={draft.name}
          maxLength={24}
          placeholder="Ex.: Hora do filme"
          onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
          autoFocus
        />
      </label>
      <div className="scene-editor-icons" role="radiogroup" aria-label="Ícone da cena">
        {ICONS.map((i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={draft.icon === i}
            className={draft.icon === i ? 'active' : ''}
            onClick={() => setDraft((d) => ({ ...d, icon: i }))}
          >
            {i}
          </button>
        ))}
      </div>
      <div className="scene-editor-rows">
        {rows.map((r) => (
          <div key={r.key} className="phase-row">
            <span>{r.label}</span>
            <div className="segmented small" role="radiogroup" aria-label={r.label}>
              {OPTIONS[r.kind].map((o) => (
                <button
                  key={o}
                  type="button"
                  role="radio"
                  aria-checked={draft.actions[r.key] === o}
                  className={draft.actions[r.key] === o ? 'active' : ''}
                  onClick={() => setDraft((d) => ({ ...d, actions: { ...d.actions, [r.key]: o } }))}
                >
                  {COMMAND_LABEL[o]}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="muted small-text">“Nada” deixa o dispositivo como está. Escolha pelo menos uma ação.</p>
      <div className="scene-editor-actions">
        {initial && (
          <button type="button" className="btn ghost danger small" onClick={() => onDelete(initial)} disabled={saving}>
            Apagar cena
          </button>
        )}
        <span className="spacer" />
        <button type="button" className="btn ghost small" onClick={onCancel} disabled={saving}>
          Cancelar
        </button>
        <button type="submit" className="btn primary small" disabled={!valid || saving}>
          {saving ? 'Salvando…' : initial ? 'Salvar' : 'Criar cena'}
        </button>
      </div>
    </form>
  )
}

export default function Scenes({ scenes, status, busy, offline, onRun, onSave, onDelete }) {
  // null = fechado; 'new' = criando; objeto = editando
  const [editing, setEditing] = useState(null)

  const remove = async (scene) => {
    if (!window.confirm(`Apagar a cena “${scene.name}”?`)) return
    if (await onDelete(scene.id)) setEditing(null)
  }

  return (
    <section className="card">
      <header className="card-head">
        <span className="card-icon">🎬</span>
        <div className="card-title">
          <h2>Cenas rápidas</h2>
          <p className="muted">Um clique faz várias coisas. Só o que precisa mudar é enviado ao ESP32.</p>
        </div>
        {editing === null && (
          <button className="btn ghost small" onClick={() => setEditing('new')}>
            ＋ Nova cena
          </button>
        )}
      </header>

      {editing !== null && (
        <SceneEditor
          key={editing === 'new' ? 'new' : editing.id}
          initial={editing === 'new' ? null : editing}
          status={status}
          onCancel={() => setEditing(null)}
          onSave={(draft) => onSave(editing === 'new' ? null : editing.id, draft)}
          onDelete={remove}
        />
      )}

      <div className="scene-grid">
        {scenes.map((s) => {
          const active = status && s.actions.every(([k, c]) => currentState(k, status) === TARGET[c])
          return (
            <div key={s.id} className="scene-item">
              <button
                className={`scene-btn ${active ? 'active' : ''}`}
                disabled={offline || busy[`scene-${s.id}`]}
                onClick={() => onRun(s)}
                title={active ? 'A casa já está neste estado' : `Executar a cena ${s.name}`}
              >
                <span className="scene-icon">{s.icon}</span>
                <span className="scene-name">
                  {s.name}
                  {s.custom && <span className="scene-custom">sua</span>}
                  {active && <span className="scene-active">ativa</span>}
                </span>
                <span className="scene-chips">
                  {s.actions.map(([k, c]) => (
                    <span key={k} className={`chip ${currentState(k, status) === TARGET[c] ? 'chip-done' : ''}`}>
                      {COMMAND_LABEL[c]} {deviceLabel(k, status).toLowerCase()}
                    </span>
                  ))}
                </span>
              </button>
              {s.custom && (
                <button
                  className="scene-edit"
                  onClick={() => setEditing(s)}
                  title={`Editar a cena ${s.name}`}
                  aria-label={`Editar a cena ${s.name}`}
                >
                  ✏️
                </button>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
