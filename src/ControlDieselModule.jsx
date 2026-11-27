import { useEffect, useState, useMemo, useRef } from 'react'
import { getDieselCargas, eliminarCargaDiesel, editarCargaDiesel, getDieselPrecio, setDieselPrecio, getDVIRVehiculos, crearCargaDiesel } from './api'

const TIPO_LABEL = { diesel: 'Diésel', gasolina: 'Gasolina', urea: 'UREA' }

function fmt(n, dec = 2) {
  if (n == null) return '—'
  return Number(n).toLocaleString('es-MX', { minimumFractionDigits: dec, maximumFractionDigits: dec })
}
function fmtKm(n) {
  if (n == null) return '—'
  return Number(n).toLocaleString('es-MX') + ' km'
}
function fmtFecha(s) {
  if (!s) return '—'
  return String(s).slice(0, 10)
}

function RendBadge({ value }) {
  if (value == null) return <span style={{ color: '#6b7280', fontSize: '12px' }}>—</span>
  const v = Number(value)
  const color = v >= 4 ? '#16a34a' : v >= 2.5 ? '#d97706' : '#dc2626'
  const bg    = v >= 4 ? '#f0fdf4' : v >= 2.5 ? '#fffbeb' : '#fef2f2'
  const border= v >= 4 ? '#bbf7d0' : v >= 2.5 ? '#fde68a' : '#fecaca'
  return (
    <span style={{ background: bg, color, border: `1px solid ${border}`, borderRadius: '999px',
      padding: '2px 10px', fontSize: '12px', fontWeight: 700, whiteSpace: 'nowrap' }}>
      {fmt(v)} km/L
    </span>
  )
}

function TipoBadge({ tipo }) {
  const styles = {
    diesel:   { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' },
    gasolina: { bg: '#fff7ed', color: '#c2410c', border: '#fed7aa' },
    urea:     { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0' },
  }
  const s = styles[tipo] || styles.urea
  return (
    <span style={{
      background: s.bg, color: s.color, border: `1px solid ${s.border}`,
      borderRadius: '999px', padding: '2px 10px', fontSize: '11px', fontWeight: 700,
    }}>
      {TIPO_LABEL[tipo] ?? tipo}
    </span>
  )
}

function FotoModal({ url, onClose }) {
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    }}>
      <img src={url} alt="Ticket" style={{ maxWidth: '90vw', maxHeight: '90vh', borderRadius: '12px' }} />
    </div>
  )
}

function EditModal({ carga, onClose, onSave }) {
  const [form, setForm] = useState({
    vehiculoNombre: carga.VehiculoNombre || '',
    fecha:          fmtFecha(carga.Fecha),
    tipo:           carga.Tipo || 'diesel',
    litros:         carga.Litros ?? '',
    kmActual:       carga.KmActual ?? '',
    valorPesos:     carga.ValorPesos ?? '',
    folioTicket:    carga.FolioTicket || '',
    operadorNombre: carga.OperadorNombre || '',
  })
  const [saving, setSaving] = useState(false)
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  async function handleSave() {
    setSaving(true)
    try {
      await onSave(carga.CargaId, {
        ...form,
        litros:     parseFloat(form.litros),
        kmActual:   parseInt(form.kmActual),
        valorPesos: form.valorPesos !== '' ? parseFloat(form.valorPesos) : null,
        folioTicket:    form.folioTicket || null,
        operadorNombre: form.operadorNombre || null,
      })
      onClose()
    } catch (e) {
      alert(e.message || 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  const inputStyle = {
    width: '100%', padding: '7px 10px', border: '1px solid #e5e7eb',
    borderRadius: '6px', fontSize: '13px', background: '#f9fafb', boxSizing: 'border-box',
  }
  const labelStyle = { fontSize: '11px', fontWeight: 600, color: '#6b7280', marginBottom: '4px', display: 'block' }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: '#fff', borderRadius: '16px', padding: '28px', width: '480px',
        maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Editar registro #{carga.CargaId}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#6b7280' }}>✕</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <div style={{ gridColumn: '1/-1' }}>
            <label style={labelStyle}>Vehículo</label>
            <input style={inputStyle} value={form.vehiculoNombre} onChange={set('vehiculoNombre')} />
          </div>
          <div>
            <label style={labelStyle}>Fecha</label>
            <input type="date" style={inputStyle} value={form.fecha} onChange={set('fecha')} />
          </div>
          <div>
            <label style={labelStyle}>Tipo</label>
            <select style={inputStyle} value={form.tipo} onChange={set('tipo')}>
              <option value="diesel">Diésel</option>
              <option value="gasolina">Gasolina</option>
              <option value="urea">UREA</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Litros</label>
            <input type="number" step="0.1" style={inputStyle} value={form.litros} onChange={set('litros')} />
          </div>
          <div>
            <label style={labelStyle}>KM Actual</label>
            <input type="number" style={inputStyle} value={form.kmActual} onChange={set('kmActual')} />
          </div>
          <div>
            <label style={labelStyle}>Valor $ / L</label>
            <input type="number" step="0.01" style={inputStyle} value={form.valorPesos} onChange={set('valorPesos')} />
          </div>
          <div>
            <label style={labelStyle}>Folio Ticket</label>
            <input style={inputStyle} value={form.folioTicket} onChange={set('folioTicket')} />
          </div>
          <div style={{ gridColumn: '1/-1' }}>
            <label style={labelStyle}>Operador</label>
            <input style={inputStyle} value={form.operadorNombre} onChange={set('operadorNombre')} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
          <button className="ghost-button" onClick={onClose}>Cancelar</button>
          <button className="primary-button" disabled={saving} onClick={handleSave}>
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>
      </div>
    </div>
  )
}

function PrecioConfig({ onClose, onUpdated }) {
  const [precios, setPrecios] = useState({ diesel: '', gasolina: '', urea: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)

  useEffect(() => {
    getDieselPrecio()
      .then(d => { setPrecios({ diesel: d.diesel ?? 0, gasolina: d.gasolina ?? 0, urea: d.urea ?? 0 }); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const setP = k => e => setPrecios(p => ({ ...p, [k]: e.target.value }))

  async function handleSave() {
    setSaving(true)
    try {
      await setDieselPrecio({
        diesel:   Number(precios.diesel),
        gasolina: Number(precios.gasolina),
        urea:     Number(precios.urea),
      })
      onUpdated({ diesel: Number(precios.diesel), gasolina: Number(precios.gasolina), urea: Number(precios.urea) })
      onClose()
    } catch (e) {
      alert(e.message || 'Error al guardar precios')
    } finally {
      setSaving(false)
    }
  }

  const inputStyle = { width: '100%', padding: '8px 12px', border: '1px solid #e5e7eb',
    borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' }
  const labelStyle = { fontSize: '11px', fontWeight: 600, color: '#6b7280', marginBottom: '5px', display: 'block' }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: '#fff', borderRadius: '16px', padding: '28px', width: '360px',
        maxWidth: '95vw', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Precio por litro</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#6b7280' }}>✕</button>
        </div>
        <p style={{ fontSize: '13px', color: '#6b7280', marginTop: 0, marginBottom: '20px' }}>
          Aparece por defecto en la app al registrar cargas. No afecta registros anteriores.
        </p>
        {loading ? <div style={{ color: '#9ca3af', fontSize: '13px' }}>Cargando...</div> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={labelStyle}>DIÉSEL ($/L)</label>
              <input type="number" step="0.01" min="0" style={inputStyle} value={precios.diesel} onChange={setP('diesel')} />
            </div>
            <div>
              <label style={labelStyle}>GASOLINA ($/L)</label>
              <input type="number" step="0.01" min="0" style={inputStyle} value={precios.gasolina} onChange={setP('gasolina')} />
            </div>
            <div>
              <label style={labelStyle}>UREA ($/L)</label>
              <input type="number" step="0.01" min="0" style={inputStyle} value={precios.urea} onChange={setP('urea')} />
            </div>
          </div>
        )}
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
          <button className="ghost-button" onClick={onClose}>Cancelar</button>
          <button className="primary-button" disabled={saving || loading} onClick={handleSave}>
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  )
}

function NuevoRegistroPanel({ precios, usuario, onClose, onCreado }) {
  const hoy = new Date().toISOString().slice(0, 10)
  const [vehiculos, setVehiculos] = useState([])
  const [form, setForm] = useState({
    vehiculoIdx: 0,
    tipo: 'diesel',
    fecha: hoy,
    litros: '',
    kmActual: '',
    valorPesos: '',
    folioTicket: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState('')
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  useEffect(() => {
    getDVIRVehiculos().then(setVehiculos).catch(() => {})
  }, [])

  // Actualizar precio al cambiar tipo
  useEffect(() => {
    const p = { diesel: precios.diesel, gasolina: precios.gasolina, urea: precios.urea }[form.tipo]
    if (p != null && p > 0) setForm(f => ({ ...f, valorPesos: String(p) }))
  }, [form.tipo, precios])

  // Pre-llenar precio inicial al cargar
  useEffect(() => {
    if (precios.diesel != null && precios.diesel > 0)
      setForm(f => ({ ...f, valorPesos: String(precios.diesel) }))
  }, [precios.diesel])

  async function handleGuardar() {
    setError('')
    if (!form.litros || !form.kmActual) { setError('Litros y KM son obligatorios'); return }
    const vehiculo = vehiculos[form.vehiculoIdx]
    setSaving(true)
    try {
      await crearCargaDiesel({
        vehiculoId:     vehiculo?.VehiculoId ?? null,
        vehiculoNombre: vehiculo?.Nombre ?? '',
        fecha:          form.fecha,
        tipo:           form.tipo,
        litros:         parseFloat(form.litros),
        kmActual:       parseInt(form.kmActual),
        valorPesos:     form.valorPesos !== '' ? parseFloat(form.valorPesos) : null,
        folioTicket:    form.folioTicket || null,
        terminal:       null,
        operadorNombre: usuario?.nombre || null,
        urlFotoTicket:  null,
      })
      onCreado()
      onClose()
    } catch (e) {
      setError(e.message || 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  const inp = {
    width: '100%', padding: '8px 10px', border: '1px solid #e5e7eb',
    borderRadius: '7px', fontSize: '13px', background: '#f9fafb', boxSizing: 'border-box',
  }
  const lbl = { fontSize: '11px', fontWeight: 600, color: '#6b7280', marginBottom: '4px', display: 'block' }

  return (
    <>
      {/* Overlay */}
      <div onClick={onClose} style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 900,
      }} />
      {/* Panel */}
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0, width: 'min(420px,100vw)',
        background: '#fff', boxShadow: '-4px 0 24px rgba(0,0,0,0.12)',
        zIndex: 901, display: 'flex', flexDirection: 'column',
      }}>
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #e5e7eb',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#9ca3af', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Control de Diésel
            </div>
            <div style={{ fontSize: '18px', fontWeight: 700, color: '#111827', marginTop: '2px' }}>
              Nueva carga
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#6b7280', lineHeight: 1 }}>✕</button>
        </div>

        {/* Formulario */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

            <div>
              <label style={lbl}>VEHÍCULO</label>
              <select style={inp} value={form.vehiculoIdx} onChange={e => setForm(f => ({ ...f, vehiculoIdx: Number(e.target.value) }))}>
                {vehiculos.length === 0
                  ? <option>Cargando...</option>
                  : vehiculos.map((v, i) => <option key={v.VehiculoId} value={i}>{v.Nombre}</option>)
                }
              </select>
            </div>

            <div>
              <label style={lbl}>TIPO DE COMBUSTIBLE</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {['diesel','gasolina','urea'].map(t => (
                  <button key={t} onClick={() => setForm(f => ({ ...f, tipo: t }))} style={{
                    flex: 1, padding: '8px', borderRadius: '7px', cursor: 'pointer', fontSize: '12px', fontWeight: 600,
                    border: form.tipo === t ? '2px solid #3b82f6' : '1px solid #e5e7eb',
                    background: form.tipo === t ? '#eff6ff' : '#f9fafb',
                    color: form.tipo === t ? '#1d4ed8' : '#374151',
                  }}>
                    {TIPO_LABEL[t]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={lbl}>FECHA</label>
              <input type="date" style={inp} value={form.fecha} onChange={set('fecha')} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={lbl}>LITROS</label>
                <input type="number" step="0.1" placeholder="0.0" style={inp} value={form.litros} onChange={set('litros')} />
              </div>
              <div>
                <label style={lbl}>KM ACTUAL (ODÓM.)</label>
                <input type="number" placeholder="0" style={inp} value={form.kmActual} onChange={set('kmActual')} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={lbl}>PRECIO ($/L)</label>
                <input type="number" step="0.01" placeholder="0.00" style={inp} value={form.valorPesos} onChange={set('valorPesos')} />
              </div>
              <div>
                <label style={lbl}>FOLIO TICKET</label>
                <input type="text" placeholder="—" style={inp} value={form.folioTicket} onChange={set('folioTicket')} />
              </div>
            </div>

            <div style={{ background: '#f0f9ff', borderRadius: '8px', padding: '10px 12px', fontSize: '12px', color: '#0369a1' }}>
              El operador se registra automáticamente como <strong>{usuario?.nombre}</strong>
            </div>

            {error && (
              <div style={{ background: '#fef2f2', borderRadius: '8px', padding: '10px 12px', fontSize: '12px', color: '#b91c1c' }}>
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid #e5e7eb', display: 'flex', gap: '10px' }}>
          <button className="ghost-button" style={{ flex: 1 }} onClick={onClose}>Cancelar</button>
          <button className="primary-button" style={{ flex: 2 }} disabled={saving} onClick={handleGuardar}>
            {saving ? 'Guardando...' : 'Registrar carga'}
          </button>
        </div>
      </div>
    </>
  )
}

export default function ControlDieselModule({ usuario }) {
  const isAdmin = usuario?.rol === 'admin' || usuario?.rol === 'encargado_vehiculos'
  const esSoloLectura = usuario?.rol === 'academia_formacion'

  const [cargas, setCargas]         = useState([])
  const [loading, setLoading]       = useState(true)
  const [fotoUrl, setFotoUrl]       = useState(null)
  const [eliminando, setEliminando] = useState(null)
  const [editando, setEditando]     = useState(null)
  const [precios, setPrecios]       = useState({ diesel: null, gasolina: null, urea: null })
  const [showPrecio, setShowPrecio] = useState(false)
  const [showNuevo, setShowNuevo]   = useState(false)
  const [tab, setTab]               = useState('registros') // 'registros' | 'resumen'

  const [filtros, setFiltros] = useState({ vehiculo: '', tipo: '', desde: '', hasta: '' })
  const setF = k => e => setFiltros(f => ({ ...f, [k]: e.target.value }))

  async function cargar() {
    setLoading(true)
    try {
      const [data, precioData] = await Promise.all([getDieselCargas(), getDieselPrecio()])
      setCargas(data)
      setPrecios({ diesel: precioData.diesel, gasolina: precioData.gasolina, urea: precioData.urea })
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { cargar() }, [])

  async function handleEliminar(id) {
    if (!window.confirm('¿Eliminar este registro?')) return
    setEliminando(id)
    try {
      await eliminarCargaDiesel(id)
      setCargas(c => c.filter(x => x.CargaId !== id))
    } catch (e) {
      alert(e.message || 'Error al eliminar')
    } finally {
      setEliminando(null)
    }
  }

  async function handleEditar(id, body) {
    await editarCargaDiesel(id, body)
    await cargar() // recargar para reflejar KmRecorridos/Rendimiento recalculados
  }

  function exportarCSV() {
    const cols = ['#','Vehículo','Tipo','Fecha','Litros','KM Actual','KM Recorridos',
                  'Rendimiento km/L','$/km','$/L','Folio','Operador']
    const rows = filtradas.map((c, i) => {
      const costoPorKm = (c.ValorPesos && c.Litros && c.KmRecorridos && c.KmRecorridos > 0)
        ? ((Number(c.ValorPesos) * Number(c.Litros)) / Number(c.KmRecorridos)).toFixed(2) : ''
      return [
        i + 1, c.VehiculoNombre, c.Tipo, fmtFecha(c.Fecha),
        c.Litros, c.KmActual, c.KmRecorridos ?? '',
        c.Rendimiento ?? '', costoPorKm,
        c.ValorPesos ?? '', c.FolioTicket ?? '', c.OperadorNombre ?? '',
      ]
    })
    const csv = [cols, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n')
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url; a.download = `control-diesel-${new Date().toISOString().slice(0,10)}.csv`
    a.click(); URL.revokeObjectURL(url)
  }

  // Filtrar y mostrar en orden ascendente (más antiguo primero)
  const filtradas = useMemo(() => {
    return cargas
      .filter(c => {
        const fecha = String(c.Fecha || '').slice(0, 10)
        if (filtros.vehiculo && !c.VehiculoNombre.toLowerCase().includes(filtros.vehiculo.toLowerCase())) return false
        if (filtros.tipo  && c.Tipo !== filtros.tipo) return false
        if (filtros.desde && fecha < filtros.desde) return false
        if (filtros.hasta && fecha > filtros.hasta) return false
        return true
      })
      .slice()
      .reverse() // orden ascendente: más antiguo arriba, nuevos al final
  }, [cargas, filtros])

  // Resumen por vehículo (solo diesel)
  const resumen = useMemo(() => {
    const mapa = {}
    cargas.filter(c => c.Tipo === 'diesel' && c.Rendimiento != null).forEach(c => {
      if (!mapa[c.VehiculoNombre]) mapa[c.VehiculoNombre] = { litros: 0, rendimientos: [], km: 0, costo: 0 }
      mapa[c.VehiculoNombre].litros += Number(c.Litros || 0)
      mapa[c.VehiculoNombre].rendimientos.push(Number(c.Rendimiento))
      mapa[c.VehiculoNombre].km += Number(c.KmRecorridos || 0)
      if (c.ValorPesos) mapa[c.VehiculoNombre].costo += Number(c.ValorPesos) * Number(c.Litros || 0)
    })
    return Object.entries(mapa).map(([nombre, d]) => ({
      nombre,
      litros: d.litros,
      km: d.km,
      rendPromedio: d.rendimientos.reduce((a, b) => a + b, 0) / d.rendimientos.length,
      costoPorKm: d.km > 0 && d.costo > 0 ? d.costo / d.km : null,
    })).sort((a, b) => a.nombre.localeCompare(b.nombre))
  }, [cargas])

  const inputStyle = {
    background: '#f8fafc', border: '1px solid #e5e7eb', borderRadius: '8px',
    padding: '7px 12px', fontSize: '13px', color: '#374151', outline: 'none',
  }

  const tabStyle = active => ({
    padding: '8px 18px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', border: 'none',
    borderBottom: active ? '2px solid #3b82f6' : '2px solid transparent',
    color: active ? '#1d4ed8' : '#6b7280', background: 'none',
  })

  return (
    <div className="cotizacion-page">
      <div className="panel card">
        {/* ── Header con precios ── */}
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <p style={{ margin: '8px 0 0', color: '#6b7280' }}>
              Registro de cargas de diésel, gasolina y UREA
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              {precios.diesel != null && (
                <span style={{ fontSize: '12px', color: '#6b7280', display: 'flex', gap: '10px' }}>
                  <span>Diésel: <strong style={{ color: '#1d4ed8' }}>${fmt(precios.diesel)}/L</strong></span>
                  <span>Gasolina: <strong style={{ color: '#c2410c' }}>${fmt(precios.gasolina)}/L</strong></span>
                  <span>UREA: <strong style={{ color: '#16a34a' }}>${fmt(precios.urea)}/L</strong></span>
                </span>
              )}
              {isAdmin && !esSoloLectura && (
                <button className="ghost-button" style={{ fontSize: '12px', padding: '5px 12px' }}
                  onClick={() => setShowPrecio(true)}>
                  ⚙ Actualizar precios
                </button>
              )}
              <button className="ghost-button" style={{ fontSize: '12px', padding: '5px 12px' }}
                disabled={loading} onClick={cargar}>
                ↻ Actualizar
              </button>
              <button className="ghost-button" style={{ fontSize: '12px', padding: '5px 12px' }}
                onClick={exportarCSV}>
                ↓ Exportar CSV
              </button>
              {!esSoloLectura && (
                <button className="primary-button" style={{ fontSize: '12px', padding: '5px 14px' }}
                  onClick={() => setShowNuevo(true)}>
                  + Nuevo registro
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', marginBottom: '20px' }}>
          <button style={tabStyle(tab === 'registros')} onClick={() => setTab('registros')}>Registros</button>
          <button style={tabStyle(tab === 'resumen')}   onClick={() => setTab('resumen')}>Rendimiento por unidad</button>
        </div>

        {/* ══ TAB: RESUMEN ══ */}
        {tab === 'resumen' && (
          <div>
            {loading ? (
              <div className="notification" style={{ textAlign: 'center' }}>Cargando...</div>
            ) : resumen.length === 0 ? (
              <div className="notification" style={{ textAlign: 'center' }}>Sin datos suficientes para calcular rendimiento.</div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                {resumen.map(r => (
                  <div key={r.nombre} style={{
                    background: '#f8fafc', border: '1px solid #e5e7eb', borderRadius: '14px',
                    padding: '16px 20px', minWidth: '220px',
                  }}>
                    <p style={{ margin: '0 0 10px', fontSize: '13px', fontWeight: 700, color: '#111827' }}>
                      {r.nombre}
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '12px', color: '#6b7280' }}>Rendimiento prom.</span>
                        <RendBadge value={r.rendPromedio} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#6b7280' }}>
                        <span>Total litros</span>
                        <strong style={{ color: '#374151' }}>{fmt(r.litros, 0)} L</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#6b7280' }}>
                        <span>Total km</span>
                        <strong style={{ color: '#374151' }}>{fmtKm(r.km)}</strong>
                      </div>
                      {r.costoPorKm != null && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#6b7280' }}>
                          <span>Costo prom. / km</span>
                          <strong style={{ color: '#374151' }}>${fmt(r.costoPorKm)}/km</strong>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══ TAB: REGISTROS ══ */}
        {tab === 'registros' && (
          <>
            {/* ── Filtros ── */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '16px', alignItems: 'flex-end' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', marginBottom: '4px' }}>Vehículo</div>
                <input style={{ ...inputStyle, width: '160px' }}
                  placeholder="Buscar..." value={filtros.vehiculo} onChange={setF('vehiculo')} />
              </div>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', marginBottom: '4px' }}>Tipo</div>
                <select style={{ ...inputStyle }} value={filtros.tipo} onChange={setF('tipo')}>
                  <option value="">Todos</option>
                  <option value="diesel">Diésel</option>
                  <option value="gasolina">Gasolina</option>
                  <option value="urea">UREA</option>
                </select>
              </div>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', marginBottom: '4px' }}>Desde</div>
                <input type="date" style={inputStyle} value={filtros.desde} onChange={setF('desde')} />
              </div>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', marginBottom: '4px' }}>Hasta</div>
                <input type="date" style={inputStyle} value={filtros.hasta} onChange={setF('hasta')} />
              </div>
              {Object.values(filtros).some(Boolean) && (
                <button className="ghost-button" style={{ fontSize: '12px' }}
                  onClick={() => setFiltros({ vehiculo: '', tipo: '', desde: '', hasta: '' })}>
                  Limpiar filtros
                </button>
              )}
            </div>

            {/* ── Tabla ── */}
            {loading ? (
              <div className="notification" style={{ textAlign: 'center' }}>Cargando registros...</div>
            ) : filtradas.length === 0 ? (
              <div className="notification" style={{ textAlign: 'center' }}>
                No hay registros de carga.
                {cargas.length === 0 && ' Registra la primera carga desde la app Android.'}
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Vehículo</th>
                      <th>Tipo</th>
                      <th>Fecha</th>
                      <th>Litros</th>
                      <th>KM Actual</th>
                      <th>KM Recorridos</th>
                      <th>Rendimiento</th>
                      <th>$/km</th>
                      <th>$/L</th>
                      <th>Folio</th>
                      <th>Operador</th>
                      <th>Ticket</th>
                      {isAdmin && <th></th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filtradas.map((c, i) => {
                      const costoPorKm = (c.ValorPesos && c.Litros && c.KmRecorridos && c.KmRecorridos > 0)
                        ? (Number(c.ValorPesos) * Number(c.Litros)) / Number(c.KmRecorridos)
                        : null
                      return (
                        <tr key={c.CargaId}>
                          <td style={{ color: '#9ca3af', fontSize: '12px' }}>{i + 1}</td>
                          <td style={{ fontWeight: 600, color: '#111827' }}>{c.VehiculoNombre}</td>
                          <td><TipoBadge tipo={c.Tipo} /></td>
                          <td style={{ whiteSpace: 'nowrap' }}>{fmtFecha(c.Fecha)}</td>
                          <td style={{ fontVariantNumeric: 'tabular-nums' }}>{fmt(c.Litros, 1)} L</td>
                          <td style={{ fontVariantNumeric: 'tabular-nums' }}>{fmtKm(c.KmActual)}</td>
                          <td style={{ fontVariantNumeric: 'tabular-nums', color: c.KmRecorridos != null ? '#374151' : '#d1d5db' }}>
                            {c.KmRecorridos != null ? fmtKm(c.KmRecorridos) : '—'}
                          </td>
                          <td><RendBadge value={c.Rendimiento} /></td>
                          <td style={{ fontVariantNumeric: 'tabular-nums' }}>
                            {costoPorKm != null
                              ? <span style={{ fontWeight: 600, color: '#374151' }}>${fmt(costoPorKm)}</span>
                              : <span style={{ color: '#d1d5db' }}>—</span>}
                          </td>
                          <td style={{ fontVariantNumeric: 'tabular-nums', color: c.ValorPesos ? '#374151' : '#d1d5db' }}>
                            {c.ValorPesos ? `$${fmt(c.ValorPesos)}` : '—'}
                          </td>
                          <td style={{ color: c.FolioTicket ? '#374151' : '#d1d5db' }}>{c.FolioTicket || '—'}</td>
                          <td style={{ color: c.OperadorNombre ? '#374151' : '#d1d5db' }}>{c.OperadorNombre || '—'}</td>
                          <td>
                            {c.UrlFotoTicket ? (
                              <button className="ghost-button"
                                style={{ fontSize: '11px', padding: '3px 8px', color: '#1d4ed8', borderColor: '#bfdbfe' }}
                                onClick={() => setFotoUrl(c.UrlFotoTicket)}>
                                Ver
                              </button>
                            ) : (
                              <span style={{ color: '#d1d5db', fontSize: '12px' }}>—</span>
                            )}
                          </td>
                          {isAdmin && (
                            <td>
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <button className="ghost-button"
                                  style={{ fontSize: '11px', padding: '3px 8px', color: '#374151', borderColor: '#e5e7eb' }}
                                  onClick={() => setEditando(c)}>
                                  Editar
                                </button>
                                <button className="ghost-button"
                                  style={{ fontSize: '11px', padding: '3px 8px', color: '#b91c1c', borderColor: '#fca5a5' }}
                                  disabled={eliminando === c.CargaId}
                                  onClick={() => handleEliminar(c.CargaId)}>
                                  {eliminando === c.CargaId ? '...' : 'Eliminar'}
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {fotoUrl    && <FotoModal url={fotoUrl} onClose={() => setFotoUrl(null)} />}
      {editando   && <EditModal carga={editando} onClose={() => setEditando(null)} onSave={handleEditar} />}
      {showPrecio && <PrecioConfig onClose={() => setShowPrecio(false)} onUpdated={p => setPrecios(p)} />}
      {showNuevo  && (
        <NuevoRegistroPanel
          precios={precios}
          usuario={usuario}
          onClose={() => setShowNuevo(false)}
          onCreado={cargar}
        />
      )}
    </div>
  )
}
