import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { getDormitorios, updateDormitorio, seedDormitorios, checkinDormitorio, checkoutDormitorio, getHistorialDormitorio, buscarAlumnosDormitorio, getGeneracionesDormitorio, buscarOperadoresDormitorio, getHistorialGlobalDormitorios, getEmpresasOperadores, getDetalleAlumno, getDetalleOperador, getEstadisticasDormitorios, getPlanosDormitorios, savePlanoDormitorio, deletePlanoDormitorio, savePosicionesDormitorios, getPlanesEstancia, createPlanEstancia, updatePlanEstancia, deletePlanEstancia, getCronogramaDormitorios, getKitRopaCama, updateKitRopaCama, getDetalleOcupante, getLimpiezaUsuariosDisponibles, getLimpiezaPersonal, createLimpiezaPersonal, updateLimpiezaPersonal, deleteLimpiezaPersonal, getLimpiezaConfig, updateLimpiezaConfig, getLimpiezaTareas, generarLimpiezaTareas, updateLimpiezaTarea, deleteLimpiezaTarea, getLimpiezaResumen, getLimpiezaHistorial } from './api'

const C = {
  disponible: '#2d9b4e', ocupada: '#0B2341', mantenimiento: '#b91c1c',
  parcial: '#FB6500',
  navy: '#0B2341', white: '#ffffff', g50: '#f9fafb', g100: '#f3f4f6',
  g200: '#e5e7eb', g400: '#9ca3af', g500: '#6b7280', g600: '#4b5563',
  g700: '#374151', g800: '#1f2937', g900: '#111827',
  mujeres: '#F6A334', hombres: '#1a5276',
}

const RW = 58, RH = 52, GAP = 6
const PLANTA_BAJA_MUJERES = [
  { codigo: 'DR-M-06', x: 200, y: 10, w: RW, h: RH },
  { codigo: 'DR-M-04', x: 200 + (RW + GAP), y: 10, w: RW, h: RH },
  { codigo: 'DR-M-02', x: 200 + 2 * (RW + GAP), y: 10, w: RW, h: RH },
  { codigo: 'DR-M-09', x: 200, y: 10 + RH + 30, w: RW, h: RH },
  { codigo: 'DR-M-08', x: 200 + (RW + GAP), y: 10 + RH + 30, w: RW, h: RH },
  { codigo: 'DR-M-07', x: 200 + 2 * (RW + GAP), y: 10 + RH + 30, w: RW, h: RH },
  { codigo: 'DR-M-05', x: 200 + 3 * (RW + GAP) + 20, y: 10 + RH + 30, w: RW, h: RH },
  { codigo: 'DR-M-03', x: 200 + 4 * (RW + GAP) + 20, y: 10 + RH + 30, w: RW, h: RH },
  { codigo: 'DR-M-01', x: 200 + 5 * (RW + GAP) + 20, y: 10 + RH + 30, w: RW, h: RH },
  { codigo: 'DR-M-10', x: 200, y: 10 + 2 * (RH + 30), w: RW, h: RH },
  { codigo: 'DR-M-11', x: 200 + (RW + GAP), y: 10 + 2 * (RH + 30), w: RW, h: RH },
  { codigo: 'DR-M-12', x: 200 + 2 * (RW + GAP), y: 10 + 2 * (RH + 30), w: RW, h: RH },
  { codigo: 'DR-M-13', x: 200 + 3 * (RW + GAP) + 20, y: 10 + 2 * (RH + 30), w: RW, h: RH },
  { codigo: 'DR-M-14', x: 200 + 4 * (RW + GAP) + 20, y: 10 + 2 * (RH + 30), w: RW, h: RH },
  { codigo: 'DR-M-15', x: 200 + 5 * (RW + GAP) + 20, y: 10 + 2 * (RH + 30), w: RW, h: RH },
]

const HX = 700, HY1 = 10, HY2 = 10 + RH + 30, HY3 = 10 + 2 * (RH + 30)
const HS = RW + GAP
const LAVW = 120
const HRX = HX + LAVW + 10
const PLANTA_BAJA_HOMBRES = [
  { codigo: 'DR-H-01', x: HRX, y: HY1, w: RW, h: RH },
  { codigo: 'DR-H-03', x: HRX + HS * 2, y: HY1, w: RW, h: RH },
  { codigo: 'DR-H-05', x: HRX + HS * 4, y: HY1, w: RW, h: RH },
  { codigo: 'DR-H-02', x: HRX, y: HY2, w: RW, h: RH },
  { codigo: 'DR-H-04', x: HRX + HS, y: HY2, w: RW, h: RH },
  { codigo: 'DR-H-06', x: HRX + HS * 2, y: HY2, w: RW, h: RH },
  { codigo: 'DR-H-07', x: HRX + HS * 3, y: HY2, w: RW, h: RH },
  { codigo: 'DR-H-08', x: HRX + HS * 4, y: HY2, w: RW, h: RH },
  { codigo: 'DR-H-09', x: HRX + HS * 5, y: HY2, w: RW, h: RH },
  { codigo: 'DR-H-10', x: HRX + HS * 6, y: HY2, w: RW, h: RH },
  { codigo: 'DR-H-20', x: HX, y: HY3, w: RW, h: RH },
  { codigo: 'DR-H-19', x: HX + HS, y: HY3, w: RW, h: RH },
  { codigo: 'DR-H-18', x: HX + HS * 2, y: HY3, w: RW, h: RH },
  { codigo: 'DR-H-17', x: HX + HS * 3, y: HY3, w: RW, h: RH },
  { codigo: 'DR-H-16', x: HX + HS * 4, y: HY3, w: RW, h: RH },
  { codigo: 'DR-H-15', x: HX + HS * 5, y: HY3, w: RW, h: RH },
  { codigo: 'DR-H-14', x: HX + HS * 6, y: HY3, w: RW, h: RH },
  { codigo: 'DR-H-13', x: HX + HS * 7, y: HY3, w: RW, h: RH },
  { codigo: 'DR-H-12', x: HX + HS * 8, y: HY3, w: RW, h: RH },
  { codigo: 'DR-H-11', x: HX + HS * 9, y: HY3, w: RW, h: RH },
]

const AY1 = 10, AY2 = 10 + RH + 24
const ALX = 160
const PLANTA_ALTA_IZQ = [
  { codigo: 'DR-H-21', x: ALX, y: AY1, w: RW, h: RH },
  { codigo: 'DR-H-23', x: ALX + HS * 2, y: AY1, w: RW, h: RH },
  { codigo: 'DR-H-25', x: ALX + HS * 4, y: AY1, w: RW, h: RH },
  { codigo: 'DR-H-22', x: ALX, y: AY2, w: RW, h: RH },
  { codigo: 'DR-H-24', x: ALX + HS, y: AY2, w: RW, h: RH },
  { codigo: 'DR-H-26', x: ALX + HS * 2, y: AY2, w: RW, h: RH },
  { codigo: 'DR-H-27', x: ALX + HS * 3, y: AY2, w: RW, h: RH },
  { codigo: 'DR-H-28', x: ALX + HS * 4, y: AY2, w: RW, h: RH },
  { codigo: 'DR-H-29', x: ALX + HS * 5, y: AY2, w: RW, h: RH },
  { codigo: 'DR-H-30', x: ALX + HS * 6, y: AY2, w: RW, h: RH },
]

const ARX = ALX + HS * 7 + 130
const PLANTA_ALTA_DER = [
  { codigo: 'DR-H-31', x: ARX, y: AY1, w: RW, h: RH },
  { codigo: 'DR-H-33', x: ARX + HS * 2, y: AY1, w: RW, h: RH },
  { codigo: 'DR-H-35', x: ARX + HS * 3, y: AY1, w: RW, h: RH },
  { codigo: 'DR-H-37', x: ARX + HS * 4, y: AY1, w: RW, h: RH },
  { codigo: 'DR-H-39', x: ARX + HS * 5, y: AY1, w: RW, h: RH },
  { codigo: 'DR-H-41', x: ARX + HS * 6, y: AY1, w: RW, h: RH },
  { codigo: 'DR-H-43', x: ARX + HS * 7, y: AY1, w: RW, h: RH },
  { codigo: 'DR-H-45', x: ARX + HS * 8, y: AY1, w: RW, h: RH },
  { codigo: 'DR-H-32', x: ARX, y: AY2, w: RW, h: RH },
  { codigo: 'DR-H-34', x: ARX + HS, y: AY2, w: RW, h: RH },
  { codigo: 'DR-H-36', x: ARX + HS * 2, y: AY2, w: RW, h: RH },
  { codigo: 'DR-H-38', x: ARX + HS * 3, y: AY2, w: RW, h: RH },
  { codigo: 'DR-H-40', x: ARX + HS * 4, y: AY2, w: RW, h: RH },
  { codigo: 'DR-H-42', x: ARX + HS * 5, y: AY2, w: RW, h: RH },
  { codigo: 'DR-H-44', x: ARX + HS * 6, y: AY2, w: RW, h: RH },
  { codigo: 'DR-H-46', x: ARX + HS * 7, y: AY2, w: RW, h: RH },
]

const PLANTA_ALTA = [...PLANTA_ALTA_IZQ, ...PLANTA_ALTA_DER]

function estadoColor(estado, ocupantes, capacidad) {
  if (estado === 'Mantenimiento') return C.mantenimiento
  if (ocupantes >= capacidad) return C.ocupada
  if (ocupantes > 0) return C.parcial
  return C.disponible
}

function estadoLabel(estado, ocupantes, capacidad) {
  if (estado === 'Mantenimiento') return 'Mantenimiento'
  if (ocupantes >= capacidad) return 'Ocupada'
  if (ocupantes > 0) return 'Parcial'
  return 'Disponible'
}

export default function Dormitorios() {
  const [dormitorios, setDormitorios] = useState([])
  const [ocupantes, setOcupantes] = useState([])
  const [loading, setLoading] = useState(true)
  const [planta, setPlanta] = useState('Baja')
  const [selected, setSelected] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [showCheckin, setShowCheckin] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  const [resultados, setResultados] = useState([])
  const [buscando, setBuscando] = useState(false)
  const [filtroEstado, setFiltroEstado] = useState('Todos')
  const [generaciones, setGeneraciones] = useState([])
  const [filtroGen, setFiltroGen] = useState('')

  // Vista principal: plano vs historial
  const [vistaActiva, setVistaActiva] = useState('plano')

  // Dual check-in: alumno vs operador
  const [tipoCheckin, setTipoCheckin] = useState('alumno')
  const [operadores, setOperadores] = useState([])
  const [busqOperador, setBusqOperador] = useState('')
  const [empresas, setEmpresas] = useState([])
  const [filtroEmpresa, setFiltroEmpresa] = useState('')
  const [cargandoOps, setCargandoOps] = useState(false)

  // Historial global
  const [histGlobal, setHistGlobal] = useState([])
  const [histLoading, setHistLoading] = useState(false)
  const [histFechaDesde, setHistFechaDesde] = useState('')
  const [histFechaHasta, setHistFechaHasta] = useState('')
  const [histBusqueda, setHistBusqueda] = useState('')
  const [histHabitacion, setHistHabitacion] = useState('')
  const [histActivo, setHistActivo] = useState('')
  const [histTipo, setHistTipo] = useState('')
  const [sortField, setSortField] = useState('FechaCheckIn')
  const [sortDir, setSortDir] = useState('desc')
  const [detallePersona, setDetallePersona] = useState(null)
  const [detalleCargando, setDetalleCargando] = useState(false)

  // Dashboard
  const [dashData, setDashData] = useState(null)
  const [dashLoading, setDashLoading] = useState(false)
  const [dashDias, setDashDias] = useState(30)

  // Plano interactivo
  const [planos, setPlanos] = useState({})
  const [editMode, setEditMode] = useState(false)
  const [dragRoom, setDragRoom] = useState(null)
  const [resizeRoom, setResizeRoom] = useState(null)
  const [localPositions, setLocalPositions] = useState({})
  const [localSizes, setLocalSizes] = useState({})
  const [selectedRooms, setSelectedRooms] = useState(new Set())
  const [bulkW, setBulkW] = useState('')
  const [bulkH, setBulkH] = useState('')
  const dragStartRef = useRef(null)
  const planoRef = useRef(null)
  const fileInputRef = useRef(null)

  const firmaCheckinRef = useRef(null)
  const firmaCheckoutRef = useRef(null)

  // Planes de estancia
  const [planesEstancia, setPlanesEstancia] = useState([])
  const [planSeleccionado, setPlanSeleccionado] = useState('')

  const [checkinResult, setCheckinResult] = useState(null)

  // Cronograma
  const [cronograma, setCronograma] = useState([])
  const [cronoLoading, setCronoLoading] = useState(false)
  const [cronoSemana, setCronoSemana] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() - d.getDay() + 1); return d.toISOString().substring(0,10)
  })
  const [cronoPlanta, setCronoPlanta] = useState('')
  const [showPlanesConfig, setShowPlanesConfig] = useState(false)
  const [nuevoPlan, setNuevoPlan] = useState({ Nombre: '', duracion: '', unidad: 'semanas' })

  // Check-out con inspección
  const [checkoutOcupante, setCheckoutOcupante] = useState(null)
  const [checkoutKit, setCheckoutKit] = useState([])
  const [checkoutInsp, setCheckoutInsp] = useState({
    InspeccionCama: 'Sin daños', InspeccionMuebles: 'Sin daños', InspeccionInfraestructura: 'Sin daños',
    SinPertenencias: true, LimpiezaFinalizada: true, ObservacionesSalida: ''
  })

  // Limpieza
  const [limpTareas, setLimpTareas] = useState([])
  const [limpPersonal, setLimpPersonal] = useState([])
  const [limpConfig, setLimpConfig] = useState({ FrecuenciaDiaria: 1, DiaProfunda: 6, AutoAsignar: true })
  const [limpResumen, setLimpResumen] = useState(null)
  const [limpSemana, setLimpSemana] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() - d.getDay() + 1); return d.toISOString().substring(0,10)
  })
  const [limpPlanta, setLimpPlanta] = useState('')
  const [limpLoading, setLimpLoading] = useState(false)
  const [limpShowConfig, setLimpShowConfig] = useState(false)
  const [limpEditTarea, setLimpEditTarea] = useState(null)
  const [limpNuevoPersonal, setLimpNuevoPersonal] = useState({ Nombre: '', Turno: 'Matutino', UsuarioId: '' })
  const [limpUsuariosDisp, setLimpUsuariosDisp] = useState([])
  const [limpSubTab, setLimpSubTab] = useState('programacion')
  const [limpHistorial, setLimpHistorial] = useState(null)
  const [limpHistLoading, setLimpHistLoading] = useState(false)
  const [limpHistFiltros, setLimpHistFiltros] = useState({
    fechaDesde: new Date(Date.now() - 30*86400000).toISOString().substring(0,10),
    fechaHasta: new Date().toISOString().substring(0,10),
    planta: '', personalId: ''
  })

  const load = useCallback(async () => {
    try {
      const data = await getDormitorios()
      setDormitorios(data.dormitorios || [])
      setOcupantes(data.ocupantes || [])
    } catch (e) { console.error(e) }
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
    getGeneracionesDormitorio().then(setGeneraciones).catch(() => {})
    getEmpresasOperadores().then(setEmpresas).catch(() => {})
    getPlanosDormitorios().then(setPlanos).catch(() => {})
    getPlanesEstancia().then(setPlanesEstancia).catch(() => {})
  }, [load])

  useEffect(() => {
    if (dormitorios.length === 0 && !loading) {
      seedDormitorios().then(() => load())
    }
  }, [dormitorios, loading, load])

  const dormMap = useMemo(() => {
    const m = {}
    dormitorios.forEach(d => { m[d.Codigo] = d })
    return m
  }, [dormitorios])

  const ocupMap = useMemo(() => {
    const m = {}
    ocupantes.forEach(o => {
      if (!m[o.DormitorioId]) m[o.DormitorioId] = []
      m[o.DormitorioId].push(o)
    })
    return m
  }, [ocupantes])

  const stats = useMemo(() => {
    const plantaDorms = dormitorios.filter(d => d.Planta === planta)
    const disp = plantaDorms.filter(d => d.Estado !== 'Mantenimiento' && d.OcupantesActuales === 0).length
    const parcial = plantaDorms.filter(d => d.Estado !== 'Mantenimiento' && d.OcupantesActuales > 0 && d.OcupantesActuales < d.Capacidad).length
    const ocup = plantaDorms.filter(d => d.Estado !== 'Mantenimiento' && d.OcupantesActuales >= d.Capacidad).length
    const mant = plantaDorms.filter(d => d.Estado === 'Mantenimiento').length
    const totalOcupantes = plantaDorms.reduce((s, d) => s + d.OcupantesActuales, 0)
    return { total: plantaDorms.length, disp, parcial, ocup, mant, totalOcupantes }
  }, [dormitorios, planta])

  const handleRoomClick = (codigo) => {
    const d = dormMap[codigo]
    if (!d) return
    setSelected(d)
    setShowModal(true)
  }

  const handleEstadoChange = async (estado) => {
    if (!selected) return
    await updateDormitorio(selected.DormitorioId, { Estado: estado, Capacidad: selected.Capacidad, Notas: selected.Notas })
    setShowModal(false)
    load()
  }

  const cargarAlumnos = async (gen) => {
    setFiltroGen(gen)
    setBusqueda('')
    if (!gen) { setResultados([]); return }
    setBuscando(true)
    try {
      const r = await buscarAlumnosDormitorio('', gen)
      setResultados(r)
    } catch (e) { console.error(e) }
    setBuscando(false)
  }

  const cargarOperadores = async (emp) => {
    setFiltroEmpresa(emp)
    setBusqOperador('')
    setCargandoOps(true)
    try {
      const r = await buscarOperadoresDormitorio('', emp)
      setOperadores(r)
    } catch (e) { console.error(e) }
    setCargandoOps(false)
  }

  useEffect(() => {
    if (tipoCheckin === 'operador' && showCheckin) {
      cargarOperadores(filtroEmpresa)
    }
  }, [tipoCheckin, showCheckin])

  const alumnosFiltrados = useMemo(() => {
    if (!busqueda) return resultados
    const q = busqueda.toLowerCase()
    return resultados.filter(a => a.NombreCompleto.toLowerCase().includes(q) || (a.Matricula || '').toLowerCase().includes(q))
  }, [resultados, busqueda])

  const operadoresFiltrados = useMemo(() => {
    if (!busqOperador) return operadores
    const q = busqOperador.toLowerCase()
    return operadores.filter(o => o.NombreCompleto.toLowerCase().includes(q) || (o.Matricula || '').toLowerCase().includes(q))
  }, [operadores, busqOperador])

  const cargarCronograma = async () => {
    setCronoLoading(true)
    try {
      const data = await getCronogramaDormitorios(cronoSemana)
      setCronograma(data)
    } catch (e) { console.error(e) }
    setCronoLoading(false)
  }

  const handleCheckin = async (persona) => {
    if (!selected) return
    if (!planSeleccionado) { alert('Selecciona un plan de estancia'); return }
    const result = await checkinDormitorio(selected.DormitorioId, { ...persona, TipoOcupante: tipoCheckin === 'alumno' ? 'Alumno' : 'Operador', PlanEstanciaId: parseInt(planSeleccionado) })
    if (tipoCheckin === 'alumno') {
      setResultados(prev => prev.filter(a => a.Id !== persona.Id))
    } else {
      setOperadores(prev => prev.filter(o => o.Id !== persona.Id))
    }
    setBusqueda('')
    setBusqOperador('')
    setShowCheckin(false)
    setCheckinResult(result)
    load()
  }

  const handleCheckout = async (ocupante) => {
    setCheckoutOcupante(ocupante)
    setCheckoutInsp({ InspeccionCama: 'Sin daños', InspeccionMuebles: 'Sin daños', InspeccionInfraestructura: 'Sin daños', SinPertenencias: true, LimpiezaFinalizada: true, ObservacionesSalida: '' })
    try {
      const kit = await getKitRopaCama(ocupante.OcupanteId)
      setCheckoutKit(kit.map(k => ({ ...k, CantidadDevuelta: k.CantidadEntregada })))
    } catch { setCheckoutKit([]) }
  }

  const confirmarCheckout = async () => {
    if (!checkoutOcupante) return
    const firma = getCanvasData(firmaCheckoutRef)
    await checkoutDormitorio(checkoutOcupante.OcupanteId, {
      ...checkoutInsp,
      kitDevuelto: checkoutKit.map(k => ({ KitId: k.KitId, CantidadDevuelta: k.CantidadDevuelta })),
      firmaCheckout: firma
    })
    setCheckoutOcupante(null)
    setShowModal(false)
    load()
  }

  const cargarHistorialGlobal = async () => {
    setHistLoading(true)
    try {
      const data = await getHistorialGlobalDormitorios({
        fechaDesde: histFechaDesde, fechaHasta: histFechaHasta,
        q: histBusqueda, habitacion: histHabitacion, activo: histActivo, tipo: histTipo,
      })
      setHistGlobal(data)
    } catch (e) { console.error(e) }
    setHistLoading(false)
  }

  const cargarLimpieza = async () => {
    setLimpLoading(true)
    try {
      const [tareas, personal, config, resumen, usuarios] = await Promise.all([
        getLimpiezaTareas(limpSemana),
        getLimpiezaPersonal(),
        getLimpiezaConfig(),
        getLimpiezaResumen(limpSemana),
        getLimpiezaUsuariosDisponibles().catch(() => [])
      ])
      setLimpTareas(tareas)
      setLimpPersonal(personal)
      setLimpConfig(config)
      setLimpResumen(resumen)
      setLimpUsuariosDisp(usuarios)
    } catch (e) { console.error(e) }
    setLimpLoading(false)
  }

  const cargarLimpiezaHistorial = async (filtros) => {
    setLimpHistLoading(true)
    try {
      const f = filtros || limpHistFiltros
      console.log('🔍 Historial filtros:', f)
      const data = await getLimpiezaHistorial(f)
      console.log('📊 Historial data:', data)
      setLimpHistorial(data || { tareas: [], resumen: { Total: 0 }, porPersona: [], porHabitacion: [] })
    } catch (e) {
      console.error('Error historial limpieza:', e)
      alert('Error historial: ' + e.message)
      setLimpHistorial({ tareas: [], resumen: { Total: 0, Completadas: 0, Pendientes: 0, EnProgreso: 0 }, porPersona: [], porHabitacion: [] })
    }
    setLimpHistLoading(false)
  }

  useEffect(() => {
    if (vistaActiva === 'historial') cargarHistorialGlobal()
    if (vistaActiva === 'dashboard') cargarDashboard()
    if (vistaActiva === 'cronograma') cargarCronograma()
    if (vistaActiva === 'limpieza') cargarLimpieza()
  }, [vistaActiva])

  const cargarDashboard = async (dias) => {
    setDashLoading(true)
    try {
      const data = await getEstadisticasDormitorios(dias || dashDias)
      if (data && data.resumen) setDashData(data)
      else setDashData(null)
    } catch (e) {
      console.error('Error cargando dashboard:', e)
      setDashData(null)
    }
    setDashLoading(false)
  }

  const exportarExcel = () => {
    if (!histOrdenado.length) return
    const headers = ['Habitación','Planta','Tipo','Nombre','Matrícula/ID','Empresa','Check-in','Check-out','Estado']
    const rows = histOrdenado.map(h => [
      h.Codigo, `${h.Planta} · ${h.Tipo}`, h.TipoOcupante || 'Alumno',
      h.NombreCompleto, h.Matricula, h.Empresa || '-',
      fmtFecha(h.FechaCheckIn, true), h.FechaCheckOut ? fmtFecha(h.FechaCheckOut, true) : '-',
      h.Activo ? 'Hospedado' : 'Finalizado',
    ])
    const esc = v => `"${String(v).replace(/"/g, '""')}"`
    const csv = '﻿' + [headers.map(esc).join(','), ...rows.map(r => r.map(esc).join(','))].join('\r\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `dormitorios_historial_${new Date().toISOString().slice(0,10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  function toggleSort(field) {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('asc') }
  }
  const sortIcon = (field) => sortField === field ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''

  const histOrdenado = useMemo(() => {
    if (!sortField) return histGlobal
    return [...histGlobal].sort((a, b) => {
      let va = a[sortField] ?? '', vb = b[sortField] ?? ''
      if (typeof va === 'string') va = va.toLowerCase()
      if (typeof vb === 'string') vb = vb.toLowerCase()
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ? 1 : -1
      return 0
    })
  }, [histGlobal, sortField, sortDir])

  const abrirDetalle = async (registro) => {
    setDetalleCargando(true)
    setDetallePersona({ ...registro, _detalle: null, _ocupante: null })
    try {
      const [personaData, ocupanteData] = await Promise.all([
        ((registro.TipoOcupante || 'Alumno') === 'Operador'
          ? getDetalleOperador(registro.Matricula)
          : getDetalleAlumno(registro.Matricula)).catch(() => null),
        getDetalleOcupante(registro.OcupanteId).catch(() => null)
      ])
      setDetallePersona(prev => ({ ...prev, _detalle: personaData, _ocupante: ocupanteData }))
    } catch (e) { console.error(e) }
    setDetalleCargando(false)
  }

  const renderRoom = (room) => {
    const d = dormMap[room.codigo]
    if (!d) return null
    const ocu = d.OcupantesActuales || 0
    const color = estadoColor(d.Estado, ocu, d.Capacidad)
    const label = estadoLabel(d.Estado, ocu, d.Capacidad)
    const matchesFiltro = filtroEstado === 'Todos' ||
      (filtroEstado === 'Disponible' && label === 'Disponible') ||
      (filtroEstado === 'Ocupada' && (label === 'Ocupada' || label === 'Parcial')) ||
      (filtroEstado === 'Mantenimiento' && label === 'Mantenimiento')
    const num = room.codigo.split('-').pop()
    const isM = room.codigo.startsWith('DR-M')
    const cap = d.Capacidad || 2
    const op = matchesFiltro ? 1 : 0.2
    const bw = 10, bh = 6, bgap = 4
    const totalBedsW = cap * bw + (cap - 1) * bgap
    const bx0 = room.x + (room.w - totalBedsW) / 2
    const by = room.y + 40
    return (
      <g key={room.codigo} onClick={() => handleRoomClick(room.codigo)} style={{ cursor: 'pointer' }}>
        <rect x={room.x} y={room.y} width={room.w} height={room.h} rx={6} ry={6}
          fill={color} stroke={matchesFiltro ? (isM ? C.mujeres : C.hombres) : '#e5e7eb'}
          strokeWidth={2} opacity={op} />
        <text x={room.x + room.w / 2} y={room.y + 18} textAnchor="middle" fontSize={10} fontWeight={700} fill="#fff" opacity={op}>
          {isM ? 'M' : 'H'}-{num}
        </text>
        <text x={room.x + room.w / 2} y={room.y + 30} textAnchor="middle" fontSize={8} fill="rgba(255,255,255,0.8)" opacity={op}>
          {ocu}/{cap}
        </text>
        {Array.from({ length: cap }).map((_, i) => {
          const filled = i < ocu
          const bx = bx0 + i * (bw + bgap)
          return (
            <g key={i} opacity={op}>
              <rect x={bx} y={by} width={bw} height={bh} rx={1.5} fill={filled ? '#fff' : 'none'} stroke="#fff" strokeWidth={0.8} opacity={filled ? 1 : 0.4} />
              <rect x={bx + 1} y={by - 1.5} width={bw - 2} height={2} rx={1} fill={filled ? '#fff' : 'none'} stroke="#fff" strokeWidth={0.5} opacity={filled ? 1 : 0.4} />
            </g>
          )
        })}
      </g>
    )
  }

  const fmtFecha = (d, conHora = false) => {
    if (!d) return '-'
    const raw = String(d).replace(/\.000Z?$/, '').replace(/Z$/, '')
    const p = raw.match(/(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/)
    if (!p) {
      const f = new Date(raw + 'T00:00:00')
      return f.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
    }
    const meses = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']
    const txt = `${p[3]} ${meses[+p[2]-1]} ${p[1]}`
    return conHora ? `${txt}, ${p[4]}:${p[5]}` : txt
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: C.g500 }}>Cargando dormitorios...</div>

  const plantaRooms = planta === 'Baja' ? [...PLANTA_BAJA_MUJERES, ...PLANTA_BAJA_HOMBRES] : PLANTA_ALTA
  const svgW = 1440
  const svgH = planta === 'Baja' ? 280 : 160

  return (
    <div style={{ padding: '0 24px 40px' }}>
      <div style={{ marginBottom: 12 }}>
        <p style={{ fontSize: 13, color: C.g500, margin: 0 }}>Gestión y ocupación de habitaciones</p>
      </div>

      {/* Tabs principales: Plano / Historial */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 20, borderBottom: `2px solid ${C.g200}` }}>
        {[
          { id: 'plano', label: 'Plano de Habitaciones' },
          { id: 'cronograma', label: 'Cronograma' },
          { id: 'limpieza', label: 'Limpieza' },
          { id: 'historial', label: 'Historial de Ocupación' },
          { id: 'dashboard', label: 'Dashboard' },
        ].map(t => (
          <button key={t.id} onClick={() => setVistaActiva(t.id)}
            style={{ padding: '10px 24px', border: 'none', borderBottom: vistaActiva === t.id ? `3px solid ${C.navy}` : '3px solid transparent',
              background: 'none', fontWeight: 600, fontSize: 14, cursor: 'pointer',
              color: vistaActiva === t.id ? C.navy : C.g400, marginBottom: -2 }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ==================== VISTA PLANO ==================== */}
      {vistaActiva === 'plano' && (
        <>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            {['Baja', 'Alta'].map(p => (
              <button key={p} onClick={() => { setPlanta(p); setEditMode(false); setLocalPositions({}); setLocalSizes({}); setDragRoom(null); setResizeRoom(null) }}
                style={{ padding: '8px 24px', borderRadius: 8, border: 'none', fontWeight: 600, fontSize: 14,
                  background: planta === p ? C.navy : C.g100, color: planta === p ? '#fff' : C.g600, cursor: 'pointer' }}>
                Planta {p}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Total', value: stats.total, color: C.navy },
              { label: 'Disponibles', value: stats.disp, color: C.disponible },
              { label: 'Parciales', value: stats.parcial, color: C.parcial },
              { label: 'Ocupadas', value: stats.ocup, color: C.ocupada },
              { label: 'Mantenimiento', value: stats.mant, color: C.mantenimiento },
              { label: 'Ocupantes', value: stats.totalOcupantes, color: C.g700 },
            ].map(s => (
              <div key={s.label} style={{ background: '#fff', borderRadius: 10, padding: '12px 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', borderTop: `3px solid ${s.color}` }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 12, color: C.g500, fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 16, alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: C.g500, fontWeight: 500 }}>Filtrar:</span>
            {['Todos', 'Disponible', 'Ocupada', 'Mantenimiento'].map(f => (
              <button key={f} onClick={() => setFiltroEstado(f)}
                style={{ padding: '4px 14px', borderRadius: 20, border: `1px solid ${filtroEstado === f ? C.navy : C.g200}`,
                  background: filtroEstado === f ? C.navy : '#fff', color: filtroEstado === f ? '#fff' : C.g600,
                  fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                {f}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 20, marginBottom: 12, fontSize: 12, color: C.g600 }}>
            {[
              { color: C.disponible, label: 'Disponible' },
              { color: C.parcial, label: 'Parcial' },
              { color: C.ocupada, label: 'Ocupada' },
              { color: C.mantenimiento, label: 'Mantenimiento' },
            ].map(l => (
              <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 14, height: 14, borderRadius: 4, background: l.color }} />
                <span>{l.label}</span>
              </div>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 16 }}>
              <div style={{ width: 14, height: 14, borderRadius: 4, border: `2px solid ${C.mujeres}`, background: 'transparent' }} />
              <span>Mujeres</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 14, height: 14, borderRadius: 4, border: `2px solid ${C.hombres}`, background: 'transparent' }} />
              <span>Hombres</span>
            </div>
          </div>

          <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 6px rgba(0,0,0,0.06)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: C.navy, margin: 0 }}>
                Planta {planta} {planta === 'Baja' ? '— Mujeres + Hombres' : '— Hombres'}
              </h3>
              <div style={{ display: 'flex', gap: 8 }}>
                {editMode && (
                  <>
                    <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={async (e) => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      const reader = new FileReader()
                      reader.onload = async (ev) => {
                        const base64 = ev.target.result
                        try {
                          await savePlanoDormitorio(planta, base64)
                          setPlanos(prev => ({ ...prev, [planta]: base64 }))
                        } catch (err) { alert('Error al subir imagen: ' + err.message) }
                      }
                      reader.readAsDataURL(file)
                      e.target.value = ''
                    }} />
                    <button onClick={() => fileInputRef.current?.click()}
                      style={{ padding: '6px 14px', borderRadius: 6, border: `1px solid ${C.g200}`, background: '#fff', fontSize: 12, fontWeight: 600, color: C.g600, cursor: 'pointer' }}>
                      {planos[planta] ? 'Cambiar imagen' : 'Subir plano'}
                    </button>
                    {planos[planta] && (
                      <button onClick={async () => {
                        if (!window.confirm('¿Eliminar la imagen del plano?')) return
                        try {
                          await deletePlanoDormitorio(planta)
                          setPlanos(prev => { const p = { ...prev }; delete p[planta]; return p })
                        } catch (err) { alert('Error: ' + err.message) }
                      }}
                        style={{ padding: '6px 14px', borderRadius: 6, border: `1px solid ${C.mantenimiento}`, background: '#fff', fontSize: 12, fontWeight: 600, color: C.mantenimiento, cursor: 'pointer' }}>
                        Quitar imagen
                      </button>
                    )}
                    <button onClick={async () => {
                      const posiciones = Object.entries(localPositions).map(([codigo, pos]) => {
                        const d = dormMap[codigo]
                        const sz = localSizes[codigo]
                        return d ? { DormitorioId: d.DormitorioId, PosX: pos.x, PosY: pos.y, SizeW: sz?.w ?? null, SizeH: sz?.h ?? null } : null
                      }).filter(Boolean)
                      if (posiciones.length > 0) {
                        try { await savePosicionesDormitorios(posiciones) } catch (err) { alert('Error al guardar: ' + err.message) }
                      }
                      setEditMode(false)
                      load()
                    }}
                      style={{ padding: '6px 14px', borderRadius: 6, border: 'none', background: C.disponible, fontSize: 12, fontWeight: 700, color: '#fff', cursor: 'pointer' }}>
                      Guardar plano
                    </button>
                    <button onClick={() => { setEditMode(false); setLocalPositions({}); setLocalSizes({}); setResizeRoom(null); setSelectedRooms(new Set()); setBulkW(''); setBulkH('') }}
                      style={{ padding: '6px 14px', borderRadius: 6, border: `1px solid ${C.g200}`, background: '#fff', fontSize: 12, fontWeight: 600, color: C.g600, cursor: 'pointer' }}>
                      Cancelar
                    </button>
                  </>
                )}
                {!editMode && (
                  <button onClick={() => {
                    const pos = {}
                    const sizes = {}
                    plantaRooms.forEach((r, i) => {
                      const d = dormMap[r.codigo]
                      if (d && d.PosX != null && d.PosY != null) {
                        pos[r.codigo] = { x: d.PosX, y: d.PosY }
                      } else {
                        const cols = 8
                        const col = i % cols
                        const row = Math.floor(i / cols)
                        pos[r.codigo] = { x: 10 + col * (80 / cols), y: 10 + row * 20 }
                      }
                      if (d && d.SizeW != null && d.SizeH != null) {
                        sizes[r.codigo] = { w: d.SizeW, h: d.SizeH }
                      }
                    })
                    setLocalPositions(pos)
                    setLocalSizes(sizes)
                    setEditMode(true)
                  }}
                    style={{ padding: '6px 14px', borderRadius: 6, border: `1px solid ${C.g200}`, background: '#fff', fontSize: 12, fontWeight: 600, color: C.navy, cursor: 'pointer' }}>
                    Editar plano
                  </button>
                )}
              </div>
            </div>

            {/* Panel de tamaño masivo */}
            {editMode && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, padding: '10px 14px', background: '#f0f4ff', borderRadius: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: C.navy }}>Tamaño:</span>
                <label style={{ fontSize: 12, color: C.g600 }}>Ancho %
                  <input type="number" min="1" max="30" step="0.5" value={bulkW} onChange={e => setBulkW(e.target.value)}
                    style={{ width: 60, marginLeft: 4, padding: '4px 6px', borderRadius: 4, border: `1px solid ${C.g200}`, fontSize: 12 }} />
                </label>
                <label style={{ fontSize: 12, color: C.g600 }}>Alto %
                  <input type="number" min="1" max="30" step="0.5" value={bulkH} onChange={e => setBulkH(e.target.value)}
                    style={{ width: 60, marginLeft: 4, padding: '4px 6px', borderRadius: 4, border: `1px solid ${C.g200}`, fontSize: 12 }} />
                </label>
                <button onClick={() => {
                  const w = parseFloat(bulkW), h = parseFloat(bulkH)
                  if (!w && !h) return
                  const targets = selectedRooms.size > 0 ? selectedRooms : new Set(plantaRooms.map(r => r.codigo))
                  setLocalSizes(prev => {
                    const next = { ...prev }
                    targets.forEach(codigo => {
                      const cur = next[codigo] || { w: 3.5, h: 5 }
                      next[codigo] = { w: w || cur.w, h: h || cur.h }
                    })
                    return next
                  })
                }}
                  style={{ padding: '5px 12px', borderRadius: 6, border: 'none', background: C.navy, color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                  Aplicar {selectedRooms.size > 0 ? `a ${selectedRooms.size} seleccionadas` : 'a todas'}
                </button>
                {selectedRooms.size > 0 && (
                  <button onClick={() => setSelectedRooms(new Set())}
                    style={{ padding: '5px 12px', borderRadius: 6, border: `1px solid ${C.g200}`, background: '#fff', fontSize: 12, color: C.g600, cursor: 'pointer' }}>
                    Deseleccionar
                  </button>
                )}
                <span style={{ fontSize: 11, color: C.g400, marginLeft: 4 }}>Clic en habitación para seleccionar/deseleccionar</span>
              </div>
            )}

            {/* Plano interactivo con imagen de fondo */}
            {planos[planta] ? (
              <div ref={planoRef}
                style={{ position: 'relative', width: '100%', overflow: 'hidden', borderRadius: 8, border: editMode ? `2px dashed ${C.accent || '#2563eb'}` : '1px solid #e5e7eb' }}
                onMouseMove={editMode ? (e) => {
                  const rect = planoRef.current.getBoundingClientRect()
                  const pxToPercX = (px) => (px / rect.width) * 100
                  const pxToPercY = (px) => (px / rect.height) * 100
                  if (resizeRoom) {
                    const curX = pxToPercX(e.clientX - rect.left)
                    const curY = pxToPercY(e.clientY - rect.top)
                    const pos = localPositions[resizeRoom]
                    if (pos) {
                      const w = Math.max(2, (curX - pos.x) * 2)
                      const h = Math.max(1.5, (curY - pos.y) * 2)
                      setLocalSizes(prev => ({ ...prev, [resizeRoom]: { w, h } }))
                    }
                  } else if (dragRoom) {
                    const x = Math.max(0, Math.min(100, pxToPercX(e.clientX - rect.left)))
                    const y = Math.max(0, Math.min(100, pxToPercY(e.clientY - rect.top)))
                    setLocalPositions(prev => ({ ...prev, [dragRoom]: { x, y } }))
                  }
                } : undefined}
                onMouseUp={() => { setDragRoom(null); setResizeRoom(null) }}
                onMouseLeave={() => { setDragRoom(null); setResizeRoom(null) }}>
                <img src={planos[planta]} alt={`Plano ${planta}`} style={{ width: '100%', display: 'block', userSelect: 'none', pointerEvents: 'none' }} draggable={false} />
                {plantaRooms.map(r => {
                  const d = dormMap[r.codigo]
                  if (!d) return null
                  const ocu = d.OcupantesActuales || 0
                  const color = estadoColor(d.Estado, ocu, d.Capacidad)
                  const label = estadoLabel(d.Estado, ocu, d.Capacidad)
                  const matchesFiltro = filtroEstado === 'Todos' ||
                    (filtroEstado === 'Disponible' && label === 'Disponible') ||
                    (filtroEstado === 'Ocupada' && (label === 'Ocupada' || label === 'Parcial')) ||
                    (filtroEstado === 'Mantenimiento' && label === 'Mantenimiento')
                  const num = r.codigo.split('-').pop()
                  const isM = r.codigo.startsWith('DR-M')
                  const pos = localPositions[r.codigo] || (d.PosX != null ? { x: d.PosX, y: d.PosY } : null)
                  if (!pos && !editMode) return null
                  const left = pos ? pos.x : 50
                  const top = pos ? pos.y : 50
                  const sz = localSizes[r.codigo] || (d.SizeW != null ? { w: d.SizeW, h: d.SizeH } : null)
                  const roomW = sz ? `${sz.w}%` : '52px'
                  const roomH = sz ? `${sz.h}%` : '40px'
                  const isActive = dragRoom === r.codigo || resizeRoom === r.codigo
                  const isSel = selectedRooms.has(r.codigo)
                  return (
                    <div key={r.codigo}
                      onMouseDown={editMode ? (e) => { e.preventDefault(); dragStartRef.current = { x: e.clientX, y: e.clientY }; setDragRoom(r.codigo) } : undefined}
                      onClick={editMode ? (e) => {
                        const ds = dragStartRef.current
                        if (ds && (Math.abs(e.clientX - ds.x) > 4 || Math.abs(e.clientY - ds.y) > 4)) return
                        setSelectedRooms(prev => { const s = new Set(prev); s.has(r.codigo) ? s.delete(r.codigo) : s.add(r.codigo); return s })
                      } : () => handleRoomClick(r.codigo)}
                      style={{
                        position: 'absolute', left: `${left}%`, top: `${top}%`, transform: 'translate(-50%, -50%)',
                        width: roomW, height: roomH, minWidth: 36, minHeight: 28, borderRadius: 6, background: color,
                        border: editMode && isSel ? '3px solid #fff' : `2px solid ${isM ? C.mujeres : C.hombres}`,
                        outline: editMode && isSel ? `2px solid ${C.navy}` : 'none',
                        opacity: matchesFiltro ? 1 : 0.2, cursor: editMode ? 'grab' : 'pointer',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                        padding: '2px', userSelect: 'none', zIndex: isActive ? 100 : 1,
                        boxShadow: isActive ? '0 4px 12px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.2)',
                        transition: isActive ? 'none' : 'box-shadow 0.15s', overflow: 'hidden',
                      }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>{isM ? 'M' : 'H'}-{num}</div>
                      <div style={{ fontSize: 8, color: 'rgba(255,255,255,0.85)', lineHeight: 1.2 }}>{ocu}/{d.Capacidad}</div>
                      {editMode && (
                        <div onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); setResizeRoom(r.codigo) }}
                          style={{ position: 'absolute', right: 0, bottom: 0, width: 10, height: 10,
                            cursor: 'nwse-resize', background: 'rgba(255,255,255,0.7)', borderTopLeftRadius: 4 }} />
                      )}
                    </div>
                  )
                })}
                {editMode && !Object.keys(localPositions).length && (
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                    <div style={{ background: 'rgba(0,0,0,0.6)', color: '#fff', padding: '12px 24px', borderRadius: 8, fontSize: 14, fontWeight: 600 }}>
                      Arrastra las habitaciones a su posición en el plano
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{ width: '100%', maxHeight: 400 }}>
                  {planta === 'Baja' && (
                    <>
                      <rect x={0} y={0} width={680} height={svgH} rx={10} fill="#fdf2f8" opacity={0.4} />
                      <text x={340} y={svgH - 6} textAnchor="middle" fontSize={11} fill={C.mujeres} fontWeight={600}>MUJERES</text>
                      <rect x={688} y={0} width={svgW - 688} height={svgH} rx={10} fill="#eff6ff" opacity={0.4} />
                      <text x={1060} y={svgH - 6} textAnchor="middle" fontSize={11} fill={C.hombres} fontWeight={600}>HOMBRES</text>
                      <rect x={10} y={10} width={180} height={52} rx={6} fill={C.g100} stroke={C.g200} strokeWidth={1} />
                      <text x={100} y={40} textAnchor="middle" fontSize={10} fill={C.g500}>BAÑOS MUJERES</text>
                      <rect x={HX} y={HY1} width={50} height={RH} rx={6} fill={C.g100} stroke={C.g200} strokeWidth={1} />
                      <text x={HX + 25} y={HY1 + 20} textAnchor="middle" fontSize={8} fill={C.g500}>CTO.</text>
                      <text x={HX + 25} y={HY1 + 32} textAnchor="middle" fontSize={7} fill={C.g500}>ELÉCT.</text>
                      <rect x={HX} y={HY2} width={LAVW} height={RH} rx={6} fill={C.g100} stroke={C.g200} strokeWidth={1} />
                      <text x={HX + LAVW / 2} y={HY2 + 30} textAnchor="middle" fontSize={9} fill={C.g500}>LAVANDERÍA</text>
                      <rect x={HRX + HS * 5 + RW + 10} y={HY1} width={HS * 2} height={RH} rx={6} fill={C.g100} stroke={C.g200} strokeWidth={1} />
                      <text x={HRX + HS * 5 + RW + 10 + HS} y={HY1 + 30} textAnchor="middle" fontSize={9} fill={C.g500}>BAÑOS HOMBRES</text>
                    </>
                  )}
                  {planta === 'Alta' && (
                    <>
                      <rect x={0} y={0} width={svgW} height={svgH} rx={10} fill="#eff6ff" opacity={0.3} />
                      <rect x={10} y={AY1} width={140} height={AY2 + RH - AY1} rx={6} fill={C.g100} stroke={C.g200} strokeWidth={1} />
                      <text x={80} y={AY1 + (AY2 + RH - AY1) / 2 - 6} textAnchor="middle" fontSize={9} fill={C.g500}>BAÑOS</text>
                      <text x={80} y={AY1 + (AY2 + RH - AY1) / 2 + 6} textAnchor="middle" fontSize={9} fill={C.g500}>HOMBRES</text>
                      <rect x={ALX + HS * 6 + RW + 8} y={AY1} width={120} height={RH} rx={6} fill={C.g100} stroke={C.g200} strokeWidth={1} />
                      <text x={ALX + HS * 6 + RW + 68} y={AY1 + 22} textAnchor="middle" fontSize={8} fill={C.g500}>BODEGA /</text>
                      <text x={ALX + HS * 6 + RW + 68} y={AY1 + 34} textAnchor="middle" fontSize={8} fill={C.g500}>SNK</text>
                      <rect x={ALX + HS * 6 + RW + 8} y={AY2} width={120} height={RH} rx={6} fill={C.g100} stroke={C.g200} strokeWidth={1} />
                      <text x={ALX + HS * 6 + RW + 68} y={AY2 + 30} textAnchor="middle" fontSize={9} fill={C.g500}>ESCALERAS</text>
                      <rect x={ARX + HS * 8 + RW + 10} y={AY1} width={120} height={AY2 + RH - AY1} rx={6} fill={C.g100} stroke={C.g200} strokeWidth={1} />
                      <text x={ARX + HS * 8 + RW + 70} y={AY1 + (AY2 + RH - AY1) / 2 - 6} textAnchor="middle" fontSize={9} fill={C.g500}>BAÑOS</text>
                      <text x={ARX + HS * 8 + RW + 70} y={AY1 + (AY2 + RH - AY1) / 2 + 6} textAnchor="middle" fontSize={9} fill={C.g500}>HOMBRES</text>
                      <text x={ALX + HS * 3} y={svgH - 4} textAnchor="middle" fontSize={10} fill={C.hombres} fontWeight={600}>ALA IZQUIERDA (H-21 a H-30)</text>
                      <text x={ARX + HS * 4} y={svgH - 4} textAnchor="middle" fontSize={10} fill={C.hombres} fontWeight={600}>ALA DERECHA (H-31 a H-46)</text>
                    </>
                  )}
                  {plantaRooms.map(r => renderRoom(r))}
                </svg>
                {editMode && (
                  <p style={{ textAlign: 'center', color: C.g400, fontSize: 13, marginTop: 8 }}>
                    Sube una imagen de plano para habilitar el modo interactivo
                  </p>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {/* ==================== VISTA CRONOGRAMA ==================== */}
      {vistaActiva === 'cronograma' && (() => {
        const lunes = new Date(cronoSemana + 'T12:00:00')
        const dias = Array.from({ length: 7 }, (_, i) => {
          const d = new Date(lunes); d.setDate(d.getDate() + i); return d
        })
        const fmtDia = d => d.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric' })
        const fmtFechaCorta = d => d.toISOString().substring(0, 10)
        const hoy = new Date().toISOString().substring(0, 10)

        const cambiarSemana = (dir) => {
          const d = new Date(lunes); d.setDate(d.getDate() + dir * 7)
          setCronoSemana(d.toISOString().substring(0, 10))
          setTimeout(cargarCronograma, 50)
        }
        const irHoy = () => {
          const d = new Date(); d.setDate(d.getDate() - d.getDay() + 1)
          setCronoSemana(d.toISOString().substring(0, 10))
          setTimeout(cargarCronograma, 50)
        }

        const habitacionesFiltradas = cronoPlanta
          ? cronograma.filter(h => h.Planta === cronoPlanta)
          : cronograma

        const liberacionesHoy = []
        const liberacionesSemana = []
        habitacionesFiltradas.forEach(h => {
          h.ocupantes.forEach(o => {
            if (!o.FechaFinEstancia) return
            const fin = fmtFechaCorta(new Date(o.FechaFinEstancia))
            if (fin === hoy) liberacionesHoy.push({ ...o, Codigo: h.Codigo })
            if (fin >= fmtFechaCorta(dias[0]) && fin <= fmtFechaCorta(dias[6])) liberacionesSemana.push({ ...o, Codigo: h.Codigo })
          })
        })

        return (
          <div>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <select value={cronoPlanta} onChange={e => setCronoPlanta(e.target.value)}
                  style={{ padding: '8px 12px', borderRadius: 8, border: `1px solid ${C.g200}`, fontSize: 13 }}>
                  <option value="">Todas las plantas</option>
                  <option value="Baja">Planta Baja</option>
                  <option value="Alta">Planta Alta</option>
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <button onClick={() => cambiarSemana(-1)} style={{ padding: '6px 12px', border: `1px solid ${C.g200}`, borderRadius: 6, background: '#fff', cursor: 'pointer', fontSize: 14 }}>‹</button>
                <span style={{ fontSize: 14, fontWeight: 600, color: C.navy, minWidth: 200, textAlign: 'center' }}>
                  {dias[0].toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })} – {dias[6].toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
                <button onClick={() => cambiarSemana(1)} style={{ padding: '6px 12px', border: `1px solid ${C.g200}`, borderRadius: 6, background: '#fff', cursor: 'pointer', fontSize: 14 }}>›</button>
              </div>
              <button onClick={irHoy} style={{ padding: '6px 16px', borderRadius: 6, border: `1px solid ${C.navy}`, background: C.navy, color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Hoy</button>
              <button onClick={cargarCronograma} disabled={cronoLoading}
                style={{ padding: '6px 16px', borderRadius: 6, border: `1px solid ${C.g200}`, background: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', color: C.navy, opacity: cronoLoading ? 0.6 : 1 }}>
                ↻ Actualizar
              </button>
              <button onClick={() => setShowPlanesConfig(!showPlanesConfig)} style={{ marginLeft: 'auto', padding: '6px 14px', borderRadius: 6, border: `1px solid ${C.g200}`, background: '#fff', fontSize: 12, cursor: 'pointer', color: C.g600 }}>⚙ Planes</button>
            </div>

            {/* Resumen rápido */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
              {[
                { label: `Hoy: ${liberacionesHoy.length} liberaciones`, icon: '🔑', bg: '#fef3c7', color: '#92400e' },
                { label: `Esta semana: ${liberacionesSemana.length}`, icon: '📅', bg: '#ede9fe', color: '#6d28d9' },
              ].map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 20, background: s.bg, fontSize: 13, fontWeight: 600, color: s.color }}>
                  <span>{s.icon}</span> {s.label}
                </div>
              ))}
            </div>

            {/* Config planes */}
            {showPlanesConfig && (
              <div style={{ background: C.g50, borderRadius: 10, padding: 16, marginBottom: 16, border: `1px solid ${C.g200}` }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: C.navy, marginBottom: 12 }}>Planes de estancia</div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                  {planesEstancia.map(p => (
                    <div key={p.PlanEstanciaId} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 8, background: '#fff', border: `1px solid ${C.g200}`, fontSize: 13 }}>
                      <span style={{ fontWeight: 600 }}>{p.Nombre}</span>
                      <span style={{ color: C.g400 }}>({p.DuracionSemanas ? `${p.DuracionSemanas} sem` : `${p.DuracionDias}d`})</span>
                      <button onClick={async () => {
                        if (!window.confirm(`¿Eliminar plan "${p.Nombre}"?`)) return
                        await deletePlanEstancia(p.PlanEstanciaId)
                        setPlanesEstancia(prev => prev.filter(x => x.PlanEstanciaId !== p.PlanEstanciaId))
                      }} style={{ background: 'none', border: 'none', color: C.g400, cursor: 'pointer', fontSize: 14, padding: '0 4px' }}>✕</button>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input value={nuevoPlan.Nombre} onChange={e => setNuevoPlan(p => ({ ...p, Nombre: e.target.value }))}
                    placeholder="Nombre (ej: 3 semanas)" style={{ padding: '6px 10px', borderRadius: 6, border: `1px solid ${C.g200}`, fontSize: 13, flex: 1 }} />
                  <input type="number" value={nuevoPlan.duracion} onChange={e => setNuevoPlan(p => ({ ...p, duracion: e.target.value }))}
                    placeholder={nuevoPlan.unidad === 'semanas' ? 'Semanas' : 'Días'} min="1"
                    style={{ padding: '6px 10px', borderRadius: 6, border: `1px solid ${C.g200}`, fontSize: 13, width: 80 }} />
                  <select value={nuevoPlan.unidad} onChange={e => setNuevoPlan(p => ({ ...p, unidad: e.target.value }))}
                    style={{ padding: '6px 10px', borderRadius: 6, border: `1px solid ${C.g200}`, fontSize: 13 }}>
                    <option value="semanas">Semanas</option>
                    <option value="dias">Días</option>
                  </select>
                  <button onClick={async () => {
                    if (!nuevoPlan.Nombre || !nuevoPlan.duracion) return
                    const dias = nuevoPlan.unidad === 'semanas' ? parseInt(nuevoPlan.duracion) * 7 : parseInt(nuevoPlan.duracion)
                    const created = await createPlanEstancia({ Nombre: nuevoPlan.Nombre, DuracionDias: dias })
                    setPlanesEstancia(prev => [...prev, created])
                    setNuevoPlan({ Nombre: '', duracion: '', unidad: 'semanas' })
                  }} style={{ padding: '6px 16px', borderRadius: 6, background: C.navy, color: '#fff', border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>+ Agregar</button>
                </div>
              </div>
            )}

            {/* Leyenda */}
            <div style={{ display: 'flex', gap: 16, marginBottom: 12, fontSize: 12, color: C.g500, alignItems: 'center' }}>
              <span>Leyenda:</span>
              {[
                { color: '#ef4444', label: 'Ocupada' },
                { color: '#f59e0b', label: 'Libera pronto' },
                { color: '#22c55e', label: 'Disponible' },
                { color: '#94a3b8', label: 'Mantenimiento' },
              ].map(l => (
                <span key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 12, height: 12, borderRadius: 3, background: l.color, display: 'inline-block' }} /> {l.label}
                </span>
              ))}
            </div>

            {/* Tabla Gantt */}
            {cronoLoading ? (
              <div style={{ padding: 40, textAlign: 'center', color: C.g400 }}>Cargando cronograma...</div>
            ) : (
              <div style={{ overflowX: 'auto', border: `1px solid ${C.g200}`, borderRadius: 10 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: C.navy, color: '#fff' }}>
                      <th style={{ padding: '10px 14px', textAlign: 'left', position: 'sticky', left: 0, background: C.navy, zIndex: 2, minWidth: 90 }}>Habitación</th>
                      {dias.map(d => (
                        <th key={fmtFechaCorta(d)} style={{ padding: '10px 8px', textAlign: 'center', minWidth: 100,
                          background: fmtFechaCorta(d) === hoy ? '#1e40af' : C.navy }}>
                          {fmtDia(d)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {habitacionesFiltradas.map(hab => {
                      return (
                        <tr key={hab.DormitorioId} style={{ borderBottom: `1px solid ${C.g100}` }}>
                          <td style={{ padding: '8px 14px', fontWeight: 600, color: C.navy, position: 'sticky', left: 0, background: '#fff', zIndex: 1, whiteSpace: 'nowrap' }}>
                            {hab.Codigo}
                          </td>
                          {dias.map(dia => {
                            const diaStr = fmtFechaCorta(dia)
                            const isMantto = hab.Estado === 'Mantenimiento'

                            const ocuDia = hab.ocupantes.filter(o => {
                              const ini = fmtFechaCorta(new Date(o.FechaCheckIn))
                              const fin = o.FechaFinEstancia ? fmtFechaCorta(new Date(o.FechaFinEstancia)) : '9999-12-31'
                              return ini <= diaStr && fin >= diaStr
                            })

                            let bg = '#dcfce7'
                            let color = '#16a34a'
                            let texto = ''

                            if (isMantto) {
                              bg = '#f1f5f9'; color = '#94a3b8'; texto = 'Mantto.'
                            } else if (ocuDia.length > 0) {
                              const liberaHoy = ocuDia.some(o => o.FechaFinEstancia && fmtFechaCorta(new Date(o.FechaFinEstancia)) === diaStr)
                              if (liberaHoy) {
                                bg = '#fef3c7'; color = '#d97706'
                                const lib = ocuDia.find(o => o.FechaFinEstancia && fmtFechaCorta(new Date(o.FechaFinEstancia)) === diaStr)
                                texto = lib ? lib.NombreCompleto.split(' ')[0] : ''
                              } else {
                                bg = '#fee2e2'; color = '#dc2626'
                                texto = ocuDia.length === 1 ? ocuDia[0].NombreCompleto.split(' ')[0] : `${ocuDia.length} ocu.`
                              }
                            }

                            return (
                              <td key={diaStr} style={{ padding: '4px 2px', textAlign: 'center' }}>
                                <div style={{ background: bg, color, borderRadius: 6, padding: '6px 4px', fontSize: 11, fontWeight: 600,
                                  border: fmtFechaCorta(dia) === hoy ? '2px solid #3b82f6' : 'none', minHeight: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                  title={ocuDia.map(o => `${o.NombreCompleto} (${o.PlanNombre || 'Sin plan'})`).join('\n')}>
                                  {texto}
                                </div>
                              </td>
                            )
                          })}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Liberaciones de hoy */}
            {liberacionesHoy.length > 0 && (
              <div style={{ marginTop: 20, background: '#fef3c7', borderRadius: 10, padding: 16 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#92400e', marginBottom: 10 }}>Liberaciones previstas hoy</div>
                {liberacionesHoy.map(o => (
                  <div key={o.OcupanteId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', background: '#fff', borderRadius: 8, marginBottom: 6, border: `1px solid #fde68a` }}>
                    <div>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{o.Codigo}</span>
                      <span style={{ color: C.g500, fontSize: 12, marginLeft: 8 }}>{o.NombreCompleto}</span>
                      <span style={{ color: C.g400, fontSize: 11, marginLeft: 8 }}>{o.PlanNombre || ''}</span>
                    </div>
                    <span style={{ fontSize: 11, color: '#d97706', fontWeight: 600 }}>{o.FechaFinEstancia ? new Date(o.FechaFinEstancia).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      })()}

      {/* ==================== VISTA LIMPIEZA ==================== */}
      {vistaActiva === 'limpieza' && (() => {
        const diasSemana = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
        const lunes = new Date(limpSemana + 'T12:00:00')
        const fechasSemana = diasSemana.map((_, i) => {
          const d = new Date(lunes); d.setDate(lunes.getDate() + i); return d.toISOString().substring(0, 10)
        })

        const tareasFiltradas = limpPlanta
          ? limpTareas.filter(t => t.Planta === limpPlanta)
          : limpTareas

        const habitaciones = [...new Set(tareasFiltradas.map(t => t.Codigo))].sort()

        const estadoColor = { Pendiente: '#f59e0b', 'En progreso': '#3b82f6', Completada: '#16a34a' }
        const tipoIcon = { Diaria: '🧹', Profunda: '🧽', Salida: '🚪' }
        const prioBg = { Normal: '#f3f4f6', Alta: '#fef3c7', Urgente: '#fee2e2' }
        const diasNombre = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

        return (
          <div>
            {/* Sub-tabs Programación / Historial */}
            <div style={{ display: 'flex', gap: 0, marginBottom: 16, borderBottom: `2px solid ${C.g200}` }}>
              {[{ id: 'programacion', label: 'Programación' }, { id: 'historial', label: 'Historial de cumplimiento' }].map(t => (
                <button key={t.id} onClick={() => { setLimpSubTab(t.id); if (t.id === 'historial') cargarLimpiezaHistorial() }}
                  style={{ padding: '8px 20px', border: 'none', borderBottom: limpSubTab === t.id ? `3px solid ${C.navy}` : '3px solid transparent',
                    background: 'none', fontWeight: 600, fontSize: 13, cursor: 'pointer',
                    color: limpSubTab === t.id ? C.navy : C.g400, marginBottom: -2 }}>
                  {t.label}
                </button>
              ))}
            </div>

            {limpSubTab === 'programacion' && (<>
            {/* Header con controles */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button onClick={() => { const d = new Date(limpSemana + 'T12:00:00'); d.setDate(d.getDate() - 7); setLimpSemana(d.toISOString().substring(0,10)); setTimeout(cargarLimpieza, 50) }}
                  style={{ padding: '6px 12px', borderRadius: 6, border: `1px solid ${C.g200}`, background: '#fff', cursor: 'pointer', fontSize: 18 }}>←</button>
                <span style={{ fontWeight: 600, fontSize: 14 }}>
                  {fechasSemana[0].substring(5)} — {fechasSemana[6].substring(5)}
                </span>
                <button onClick={() => { const d = new Date(limpSemana + 'T12:00:00'); d.setDate(d.getDate() + 7); setLimpSemana(d.toISOString().substring(0,10)); setTimeout(cargarLimpieza, 50) }}
                  style={{ padding: '6px 12px', borderRadius: 6, border: `1px solid ${C.g200}`, background: '#fff', cursor: 'pointer', fontSize: 18 }}>→</button>
                <select value={limpPlanta} onChange={e => setLimpPlanta(e.target.value)}
                  style={{ padding: '6px 12px', borderRadius: 6, border: `1px solid ${C.g200}`, fontSize: 13 }}>
                  <option value="">Todas las plantas</option>
                  <option value="Baja">Planta Baja</option>
                  <option value="Alta">Planta Alta</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={cargarLimpieza} disabled={limpLoading}
                  style={{ padding: '8px 16px', borderRadius: 8, border: `1px solid ${C.g200}`, background: '#fff', fontSize: 13, cursor: 'pointer', fontWeight: 600, color: C.navy, opacity: limpLoading ? 0.6 : 1 }}>
                  ↻ Actualizar
                </button>
                <button onClick={() => setLimpShowConfig(!limpShowConfig)}
                  style={{ padding: '8px 16px', borderRadius: 8, border: `1px solid ${C.g200}`, background: '#fff', fontSize: 13, cursor: 'pointer', fontWeight: 600 }}>
                  Configuración
                </button>
                <button onClick={async () => {
                  if (!confirm('¿Generar tareas de limpieza para esta semana? Se reemplazarán las pendientes.')) return
                  await generarLimpiezaTareas(limpSemana)
                  cargarLimpieza()
                }}
                  style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: '#16a34a', color: '#fff', fontSize: 13, cursor: 'pointer', fontWeight: 600 }}>
                  Generar semana
                </button>
              </div>
            </div>

            {/* Resumen del día */}
            {limpResumen && limpResumen.resumen && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10, marginBottom: 16 }}>
                {[
                  { label: 'Total', value: limpResumen.resumen.Total || 0, bg: '#eff6ff', color: '#2563eb' },
                  { label: 'Pendientes', value: limpResumen.resumen.Pendientes || 0, bg: '#fffbeb', color: '#d97706' },
                  { label: 'En progreso', value: limpResumen.resumen.EnProgreso || 0, bg: '#eff6ff', color: '#2563eb' },
                  { label: 'Completadas', value: limpResumen.resumen.Completadas || 0, bg: '#f0fdf4', color: '#16a34a' },
                ].map(s => (
                  <div key={s.label} style={{ background: s.bg, borderRadius: 10, padding: 14, textAlign: 'center' }}>
                    <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.value}</div>
                    <div style={{ fontSize: 11, color: s.color, opacity: 0.8 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Carga por persona */}
            {limpResumen && limpResumen.cargaPersonal && limpResumen.cargaPersonal.length > 0 && (
              <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
                {limpResumen.cargaPersonal.map(p => (
                  <div key={p.PersonalId} style={{ background: '#fff', border: `1px solid ${C.g200}`, borderRadius: 8, padding: '8px 14px', fontSize: 12 }}>
                    <span style={{ fontWeight: 600 }}>{p.Nombre}</span>
                    <span style={{ color: C.g400, marginLeft: 6 }}>{p.Turno}</span>
                    <span style={{ marginLeft: 8, color: '#16a34a', fontWeight: 600 }}>{p.Completadas}/{p.TotalTareas}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Panel de configuración */}
            {limpShowConfig && (
              <div style={{ background: '#fff', border: `1px solid ${C.g200}`, borderRadius: 12, padding: 20, marginBottom: 16 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.navy, marginBottom: 14 }}>Configuración de limpieza</div>

                {/* Config general */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
                  <div>
                    <label style={{ fontSize: 11, color: C.g500, display: 'block', marginBottom: 4 }}>Frecuencia diaria (cada N días)</label>
                    <input type="number" min="1" max="7" value={limpConfig.FrecuenciaDiaria}
                      onChange={e => setLimpConfig(p => ({ ...p, FrecuenciaDiaria: parseInt(e.target.value) || 1 }))}
                      style={{ width: '100%', padding: 8, borderRadius: 6, border: `1px solid ${C.g200}`, fontSize: 13 }} />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, color: C.g500, display: 'block', marginBottom: 4 }}>Día limpieza profunda</label>
                    <select value={limpConfig.DiaProfunda} onChange={e => setLimpConfig(p => ({ ...p, DiaProfunda: parseInt(e.target.value) }))}
                      style={{ width: '100%', padding: 8, borderRadius: 6, border: `1px solid ${C.g200}`, fontSize: 13 }}>
                      {diasNombre.map((d, i) => <option key={i} value={i}>{d}</option>)}
                    </select>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 18 }}>
                    <input type="checkbox" checked={limpConfig.AutoAsignar} onChange={e => setLimpConfig(p => ({ ...p, AutoAsignar: e.target.checked }))} />
                    <label style={{ fontSize: 12 }}>Auto-asignar personal</label>
                  </div>
                </div>
                <button onClick={async () => { await updateLimpiezaConfig(limpConfig); alert('Configuración guardada') }}
                  style={{ padding: '8px 20px', borderRadius: 8, border: 'none', background: C.navy, color: '#fff', fontSize: 13, cursor: 'pointer', fontWeight: 600, marginBottom: 16 }}>
                  Guardar configuración
                </button>

                {/* Personal */}
                <div style={{ fontSize: 13, fontWeight: 700, color: C.navy, marginBottom: 10, borderTop: `1px solid ${C.g200}`, paddingTop: 14 }}>Personal de limpieza</div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                  {limpUsuariosDisp.length > 0 && (
                    <select value={limpNuevoPersonal.UsuarioId} onChange={e => {
                      const uid = e.target.value
                      if (uid) {
                        const u = limpUsuariosDisp.find(x => x.UsuarioId === parseInt(uid))
                        setLimpNuevoPersonal(p => ({ ...p, UsuarioId: uid, Nombre: u ? u.Nombre : p.Nombre }))
                      } else {
                        setLimpNuevoPersonal(p => ({ ...p, UsuarioId: '' }))
                      }
                    }}
                      style={{ padding: 8, borderRadius: 6, border: `1px solid ${C.g200}`, fontSize: 13, minWidth: 180 }}>
                      <option value="">Vincular usuario (opcional)</option>
                      {limpUsuariosDisp.map(u => <option key={u.UsuarioId} value={u.UsuarioId}>{u.Nombre}</option>)}
                    </select>
                  )}
                  <input placeholder="Nombre" value={limpNuevoPersonal.Nombre} onChange={e => setLimpNuevoPersonal(p => ({ ...p, Nombre: e.target.value }))}
                    style={{ flex: 1, padding: 8, borderRadius: 6, border: `1px solid ${C.g200}`, fontSize: 13, minWidth: 140 }} />
                  <select value={limpNuevoPersonal.Turno} onChange={e => setLimpNuevoPersonal(p => ({ ...p, Turno: e.target.value }))}
                    style={{ padding: 8, borderRadius: 6, border: `1px solid ${C.g200}`, fontSize: 13 }}>
                    <option value="Matutino">Matutino</option>
                    <option value="Vespertino">Vespertino</option>
                  </select>
                  <button onClick={async () => {
                    if (!limpNuevoPersonal.Nombre.trim()) return
                    await createLimpiezaPersonal({ ...limpNuevoPersonal, UsuarioId: limpNuevoPersonal.UsuarioId ? parseInt(limpNuevoPersonal.UsuarioId) : null })
                    setLimpNuevoPersonal({ Nombre: '', Turno: 'Matutino', UsuarioId: '' })
                    const [p, u] = await Promise.all([getLimpiezaPersonal(), getLimpiezaUsuariosDisponibles().catch(() => [])])
                    setLimpPersonal(p); setLimpUsuariosDisp(u)
                  }}
                    style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: '#16a34a', color: '#fff', fontSize: 13, cursor: 'pointer', fontWeight: 600 }}>
                    Agregar
                  </button>
                </div>
                {limpPersonal.map(p => (
                  <div key={p.PersonalId} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', borderBottom: `1px solid ${C.g100}` }}>
                    <span style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{p.Nombre}</span>
                    {p.UsuarioId && <span style={{ fontSize: 10, color: '#2563eb', background: '#eff6ff', padding: '2px 6px', borderRadius: 4 }}>Vinculado</span>}
                    <span style={{ fontSize: 11, color: C.g500, background: C.g100, padding: '2px 8px', borderRadius: 4 }}>{p.Turno}</span>
                    <span style={{ fontSize: 11, color: p.Activo ? '#16a34a' : '#dc2626', fontWeight: 600 }}>{p.Activo ? 'Activo' : 'Inactivo'}</span>
                    <button onClick={async () => {
                      await updateLimpiezaPersonal(p.PersonalId, { ...p, Activo: !p.Activo })
                      const up = await getLimpiezaPersonal(); setLimpPersonal(up)
                    }}
                      style={{ padding: '4px 10px', borderRadius: 6, border: `1px solid ${C.g200}`, background: '#fff', fontSize: 11, cursor: 'pointer' }}>
                      {p.Activo ? 'Desactivar' : 'Activar'}
                    </button>
                    <button onClick={async () => {
                      if (!confirm(`¿Eliminar a ${p.Nombre}?`)) return
                      await deleteLimpiezaPersonal(p.PersonalId)
                      const up = await getLimpiezaPersonal(); setLimpPersonal(up)
                    }}
                      style={{ padding: '4px 10px', borderRadius: 6, border: 'none', background: '#fee2e2', color: '#dc2626', fontSize: 11, cursor: 'pointer' }}>
                      Eliminar
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Tabla calendario semanal */}
            {limpLoading ? (
              <div style={{ padding: 40, textAlign: 'center', color: C.g400 }}>Cargando programa de limpieza...</div>
            ) : limpTareas.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center' }}>
                <div style={{ color: C.g400, marginBottom: 12, fontSize: 14 }}>No hay tareas programadas esta semana</div>
                <div style={{ color: C.g400, fontSize: 12 }}>Presiona "Generar semana" para crear el programa automáticamente</div>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: C.g50 }}>
                      <th style={{ ...thS, position: 'sticky', left: 0, background: C.g50, zIndex: 2, minWidth: 90 }}>Habitación</th>
                      {fechasSemana.map((f, i) => (
                        <th key={f} style={{ ...thS, textAlign: 'center', minWidth: 120 }}>
                          {diasSemana[i]} {f.substring(8)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {habitaciones.map(hab => (
                      <tr key={hab} style={{ borderBottom: `1px solid ${C.g200}` }}>
                        <td style={{ ...tdS, fontWeight: 600, position: 'sticky', left: 0, background: '#fff', zIndex: 1 }}>{hab}</td>
                        {fechasSemana.map(f => {
                          const tareasDelDia = tareasFiltradas.filter(t => t.Codigo === hab && t.FechaProgramada && t.FechaProgramada.substring(0, 10) === f)
                          return (
                            <td key={f} style={{ ...tdS, textAlign: 'center', padding: 4 }}>
                              {tareasDelDia.map(t => (
                                <div key={t.TareaId} onClick={() => setLimpEditTarea(t)}
                                  style={{ background: prioBg[t.Prioridad] || C.g50, borderLeft: `3px solid ${estadoColor[t.Estado] || C.g400}`,
                                    borderRadius: 6, padding: '4px 6px', marginBottom: 2, cursor: 'pointer', textAlign: 'left', fontSize: 11 }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span>{tipoIcon[t.Tipo] || ''} {t.Tipo}</span>
                                    <span style={{ fontSize: 9, background: estadoColor[t.Estado], color: '#fff', padding: '1px 5px', borderRadius: 4 }}>
                                      {t.Estado === 'Completada' ? '✓' : t.Estado === 'En progreso' ? '⏳' : '○'}
                                    </span>
                                  </div>
                                  {t.PersonalNombre && <div style={{ fontSize: 10, color: C.g500, marginTop: 2 }}>{t.PersonalNombre}</div>}
                                </div>
                              ))}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Modal editar tarea */}
            {limpEditTarea && (
              <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000 }}
                onClick={() => setLimpEditTarea(null)}>
                <div style={{ background: '#fff', borderRadius: 16, padding: 24, width: 420, maxHeight: '80vh', overflowY: 'auto' }}
                  onClick={e => e.stopPropagation()}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: C.navy }}>
                      {tipoIcon[limpEditTarea.Tipo]} {limpEditTarea.Tipo} — {limpEditTarea.Codigo}
                    </div>
                    <button onClick={() => setLimpEditTarea(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: C.g400 }}>×</button>
                  </div>

                  <div style={{ fontSize: 12, color: C.g500, marginBottom: 16 }}>
                    {limpEditTarea.FechaProgramada && fmtFecha(limpEditTarea.FechaProgramada)}
                  </div>

                  <div style={{ marginBottom: 12 }}>
                    <label style={{ fontSize: 11, color: C.g500, display: 'block', marginBottom: 4 }}>Estado</label>
                    <select value={limpEditTarea.Estado} onChange={e => setLimpEditTarea(p => ({ ...p, Estado: e.target.value }))}
                      style={{ width: '100%', padding: 8, borderRadius: 6, border: `1px solid ${C.g200}`, fontSize: 13 }}>
                      <option>Pendiente</option><option>En progreso</option><option>Completada</option>
                    </select>
                  </div>

                  <div style={{ marginBottom: 12 }}>
                    <label style={{ fontSize: 11, color: C.g500, display: 'block', marginBottom: 4 }}>Asignado a</label>
                    <select value={limpEditTarea.PersonalAsignadoId || ''} onChange={e => setLimpEditTarea(p => ({ ...p, PersonalAsignadoId: e.target.value ? parseInt(e.target.value) : null }))}
                      style={{ width: '100%', padding: 8, borderRadius: 6, border: `1px solid ${C.g200}`, fontSize: 13 }}>
                      <option value="">Sin asignar</option>
                      {limpPersonal.filter(p => p.Activo).map(p => <option key={p.PersonalId} value={p.PersonalId}>{p.Nombre} ({p.Turno})</option>)}
                    </select>
                  </div>

                  <div style={{ marginBottom: 12 }}>
                    <label style={{ fontSize: 11, color: C.g500, display: 'block', marginBottom: 4 }}>Prioridad</label>
                    <select value={limpEditTarea.Prioridad} onChange={e => setLimpEditTarea(p => ({ ...p, Prioridad: e.target.value }))}
                      style={{ width: '100%', padding: 8, borderRadius: 6, border: `1px solid ${C.g200}`, fontSize: 13 }}>
                      <option>Normal</option><option>Alta</option><option>Urgente</option>
                    </select>
                  </div>

                  <div style={{ marginBottom: 12 }}>
                    <label style={{ fontSize: 11, color: C.g500, display: 'block', marginBottom: 4 }}>Observaciones</label>
                    <textarea value={limpEditTarea.Observaciones || ''} onChange={e => setLimpEditTarea(p => ({ ...p, Observaciones: e.target.value }))}
                      style={{ width: '100%', padding: 8, borderRadius: 6, border: `1px solid ${C.g200}`, fontSize: 13, minHeight: 60, resize: 'vertical' }} />
                  </div>

                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <button onClick={async () => {
                      if (!confirm('¿Eliminar esta tarea?')) return
                      await deleteLimpiezaTarea(limpEditTarea.TareaId)
                      setLimpEditTarea(null); cargarLimpieza()
                    }}
                      style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: '#fee2e2', color: '#dc2626', fontSize: 13, cursor: 'pointer', fontWeight: 600 }}>
                      Eliminar
                    </button>
                    <button onClick={async () => {
                      await updateLimpiezaTarea(limpEditTarea.TareaId, limpEditTarea)
                      setLimpEditTarea(null); cargarLimpieza()
                    }}
                      style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: C.navy, color: '#fff', fontSize: 13, cursor: 'pointer', fontWeight: 600 }}>
                      Guardar
                    </button>
                  </div>
                </div>
              </div>
            )}
            </>)}

            {/* ========== HISTORIAL DE CUMPLIMIENTO ========== */}
            {limpSubTab === 'historial' && (
              <div>
                {/* Filtros */}
                <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                  <div>
                    <label style={{ fontSize: 11, color: C.g500, display: 'block', marginBottom: 4 }}>Desde</label>
                    <input type="date" value={limpHistFiltros.fechaDesde} onChange={e => setLimpHistFiltros(p => ({ ...p, fechaDesde: e.target.value }))}
                      style={{ padding: 8, borderRadius: 6, border: `1px solid ${C.g200}`, fontSize: 13 }} />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, color: C.g500, display: 'block', marginBottom: 4 }}>Hasta</label>
                    <input type="date" value={limpHistFiltros.fechaHasta} onChange={e => setLimpHistFiltros(p => ({ ...p, fechaHasta: e.target.value }))}
                      style={{ padding: 8, borderRadius: 6, border: `1px solid ${C.g200}`, fontSize: 13 }} />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, color: C.g500, display: 'block', marginBottom: 4 }}>Planta</label>
                    <select value={limpHistFiltros.planta} onChange={e => setLimpHistFiltros(p => ({ ...p, planta: e.target.value }))}
                      style={{ padding: 8, borderRadius: 6, border: `1px solid ${C.g200}`, fontSize: 13 }}>
                      <option value="">Todas</option>
                      <option value="Baja">Baja</option>
                      <option value="Alta">Alta</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 11, color: C.g500, display: 'block', marginBottom: 4 }}>Personal</label>
                    <select value={limpHistFiltros.personalId} onChange={e => setLimpHistFiltros(p => ({ ...p, personalId: e.target.value }))}
                      style={{ padding: 8, borderRadius: 6, border: `1px solid ${C.g200}`, fontSize: 13 }}>
                      <option value="">Todos</option>
                      {limpPersonal.map(p => <option key={p.PersonalId} value={p.PersonalId}>{p.Nombre}</option>)}
                    </select>
                  </div>
                  <button onClick={() => cargarLimpiezaHistorial()}
                    style={{ padding: '8px 20px', borderRadius: 8, border: 'none', background: C.navy, color: '#fff', fontSize: 13, cursor: 'pointer', fontWeight: 600, height: 36 }}>
                    Buscar
                  </button>
                </div>

                {limpHistLoading ? (
                  <div style={{ padding: 40, textAlign: 'center', color: C.g400 }}>Cargando historial...</div>
                ) : !limpHistorial ? (
                  <div style={{ padding: 40, textAlign: 'center', color: C.g400 }}>Selecciona un rango de fechas y presiona Buscar</div>
                ) : (() => {
                  const r = limpHistorial.resumen || {}
                  const pct = r.Total ? Math.round((r.Completadas / r.Total) * 100) : 0
                  const pctColor = pct >= 80 ? '#16a34a' : pct >= 50 ? '#d97706' : '#dc2626'

                  return (
                    <>
                      {/* Resumen general */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10, marginBottom: 20 }}>
                        <div style={{ background: pct >= 80 ? '#f0fdf4' : pct >= 50 ? '#fffbeb' : '#fef2f2', borderRadius: 10, padding: 16, textAlign: 'center' }}>
                          <div style={{ fontSize: 32, fontWeight: 700, color: pctColor }}>{pct}%</div>
                          <div style={{ fontSize: 11, color: pctColor }}>Cumplimiento</div>
                        </div>
                        <div style={{ background: '#eff6ff', borderRadius: 10, padding: 16, textAlign: 'center' }}>
                          <div style={{ fontSize: 24, fontWeight: 700, color: '#2563eb' }}>{r.Total || 0}</div>
                          <div style={{ fontSize: 11, color: '#2563eb' }}>Total tareas</div>
                        </div>
                        <div style={{ background: '#f0fdf4', borderRadius: 10, padding: 16, textAlign: 'center' }}>
                          <div style={{ fontSize: 24, fontWeight: 700, color: '#16a34a' }}>{r.Completadas || 0}</div>
                          <div style={{ fontSize: 11, color: '#16a34a' }}>Completadas</div>
                        </div>
                        <div style={{ background: '#fffbeb', borderRadius: 10, padding: 16, textAlign: 'center' }}>
                          <div style={{ fontSize: 24, fontWeight: 700, color: '#d97706' }}>{r.Pendientes || 0}</div>
                          <div style={{ fontSize: 11, color: '#d97706' }}>Pendientes</div>
                        </div>
                      </div>

                      {/* Cumplimiento por persona */}
                      {limpHistorial.porPersona && limpHistorial.porPersona.length > 0 && (
                        <div style={{ marginBottom: 20 }}>
                          <div style={{ fontSize: 14, fontWeight: 700, color: C.navy, marginBottom: 10 }}>Cumplimiento por persona</div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 10 }}>
                            {limpHistorial.porPersona.map(p => {
                              const pp = p.Total ? Math.round((p.Completadas / p.Total) * 100) : 0
                              const pc = pp >= 80 ? '#16a34a' : pp >= 50 ? '#d97706' : '#dc2626'
                              return (
                                <div key={p.PersonalId} style={{ background: '#fff', border: `1px solid ${C.g200}`, borderRadius: 10, padding: 14 }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                    <span style={{ fontWeight: 600, fontSize: 13 }}>{p.Nombre}</span>
                                    <span style={{ fontWeight: 700, fontSize: 16, color: pc }}>{pp}%</span>
                                  </div>
                                  <div style={{ background: C.g100, borderRadius: 4, height: 8, overflow: 'hidden' }}>
                                    <div style={{ width: `${pp}%`, height: '100%', background: pc, borderRadius: 4, transition: 'width 0.3s' }} />
                                  </div>
                                  <div style={{ fontSize: 11, color: C.g500, marginTop: 4 }}>{p.Completadas}/{p.Total} tareas</div>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      {/* Cumplimiento por habitación */}
                      {limpHistorial.porHabitacion && limpHistorial.porHabitacion.length > 0 && (
                        <div style={{ marginBottom: 20 }}>
                          <div style={{ fontSize: 14, fontWeight: 700, color: C.navy, marginBottom: 10 }}>Cumplimiento por habitación</div>
                          <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                              <thead><tr style={{ background: C.g50 }}>
                                <th style={thS}>Habitación</th>
                                <th style={thS}>Planta</th>
                                <th style={{ ...thS, textAlign: 'center' }}>Total</th>
                                <th style={{ ...thS, textAlign: 'center' }}>Completadas</th>
                                <th style={{ ...thS, textAlign: 'center' }}>Cumplimiento</th>
                              </tr></thead>
                              <tbody>
                                {limpHistorial.porHabitacion.map(h => {
                                  const hp = h.Total ? Math.round((h.Completadas / h.Total) * 100) : 0
                                  const hc = hp >= 80 ? '#16a34a' : hp >= 50 ? '#d97706' : '#dc2626'
                                  return (
                                    <tr key={h.Codigo} style={{ borderBottom: `1px solid ${C.g200}` }}>
                                      <td style={{ ...tdS, fontWeight: 600 }}>{h.Codigo}</td>
                                      <td style={tdS}>{h.Planta}</td>
                                      <td style={{ ...tdS, textAlign: 'center' }}>{h.Total}</td>
                                      <td style={{ ...tdS, textAlign: 'center' }}>{h.Completadas}</td>
                                      <td style={{ ...tdS, textAlign: 'center' }}>
                                        <span style={{ fontWeight: 700, color: hc }}>{hp}%</span>
                                      </td>
                                    </tr>
                                  )
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* Detalle de tareas */}
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: C.navy, marginBottom: 10 }}>Detalle de tareas ({limpHistorial.tareas?.length || 0})</div>
                        <div style={{ overflowX: 'auto', maxHeight: 400, overflowY: 'auto' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                            <thead><tr style={{ background: C.g50, position: 'sticky', top: 0 }}>
                              <th style={thS}>Fecha</th>
                              <th style={thS}>Habitación</th>
                              <th style={thS}>Tipo</th>
                              <th style={thS}>Asignado</th>
                              <th style={thS}>Estado</th>
                              <th style={thS}>Prioridad</th>
                              <th style={thS}>Observaciones</th>
                            </tr></thead>
                            <tbody>
                              {(limpHistorial.tareas || []).map(t => {
                                const ec = { Completada: '#16a34a', 'En progreso': '#3b82f6', Pendiente: '#d97706' }
                                return (
                                  <tr key={t.TareaId} style={{ borderBottom: `1px solid ${C.g100}` }}>
                                    <td style={tdS}>{t.FechaProgramada ? t.FechaProgramada.substring(0, 10) : '-'}</td>
                                    <td style={{ ...tdS, fontWeight: 600 }}>{t.Codigo}</td>
                                    <td style={tdS}>{t.Tipo}</td>
                                    <td style={tdS}>{t.PersonalNombre || '-'}</td>
                                    <td style={tdS}>
                                      <span style={{ background: ec[t.Estado] || C.g400, color: '#fff', padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 600 }}>
                                        {t.Estado}
                                      </span>
                                    </td>
                                    <td style={tdS}>{t.Prioridad}</td>
                                    <td style={{ ...tdS, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.Observaciones || '-'}</td>
                                  </tr>
                                )
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </>
                  )
                })()}
              </div>
            )}
          </div>
        )
      })()}

      {/* ==================== VISTA HISTORIAL ==================== */}
      {vistaActiva === 'historial' && (
        <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 6px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: C.navy, marginBottom: 16 }}>Historial de Ocupación</h3>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16, alignItems: 'flex-end' }}>
            <div>
              <label style={{ fontSize: 11, color: C.g500, display: 'block', marginBottom: 4 }}>Desde</label>
              <input type="date" value={histFechaDesde} onChange={e => setHistFechaDesde(e.target.value)}
                style={{ padding: '7px 10px', borderRadius: 8, border: `1px solid ${C.g200}`, fontSize: 13 }} />
            </div>
            <div>
              <label style={{ fontSize: 11, color: C.g500, display: 'block', marginBottom: 4 }}>Hasta</label>
              <input type="date" value={histFechaHasta} onChange={e => setHistFechaHasta(e.target.value)}
                style={{ padding: '7px 10px', borderRadius: 8, border: `1px solid ${C.g200}`, fontSize: 13 }} />
            </div>
            <div>
              <label style={{ fontSize: 11, color: C.g500, display: 'block', marginBottom: 4 }}>Nombre / Matrícula</label>
              <input value={histBusqueda} onChange={e => setHistBusqueda(e.target.value)} placeholder="Buscar..."
                style={{ padding: '7px 10px', borderRadius: 8, border: `1px solid ${C.g200}`, fontSize: 13, width: 180 }} />
            </div>
            <div>
              <label style={{ fontSize: 11, color: C.g500, display: 'block', marginBottom: 4 }}>Habitación</label>
              <input value={histHabitacion} onChange={e => setHistHabitacion(e.target.value)} placeholder="Ej: M-01, H-20..."
                style={{ padding: '7px 10px', borderRadius: 8, border: `1px solid ${C.g200}`, fontSize: 13, width: 140 }} />
            </div>
            <div>
              <label style={{ fontSize: 11, color: C.g500, display: 'block', marginBottom: 4 }}>Estado</label>
              <select value={histActivo} onChange={e => setHistActivo(e.target.value)}
                style={{ padding: '7px 10px', borderRadius: 8, border: `1px solid ${C.g200}`, fontSize: 13, background: '#fff' }}>
                <option value="">Todos</option>
                <option value="1">Activos (hospedados)</option>
                <option value="0">Finalizados (check-out)</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, color: C.g500, display: 'block', marginBottom: 4 }}>Tipo</label>
              <select value={histTipo} onChange={e => setHistTipo(e.target.value)}
                style={{ padding: '7px 10px', borderRadius: 8, border: `1px solid ${C.g200}`, fontSize: 13, background: '#fff' }}>
                <option value="">Todos</option>
                <option value="Alumno">Alumno</option>
                <option value="Operador">Operador</option>
              </select>
            </div>
            <button onClick={cargarHistorialGlobal}
              style={{ padding: '8px 20px', borderRadius: 8, border: 'none', background: C.navy, color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer', height: 36 }}>
              Buscar
            </button>
            <button onClick={cargarHistorialGlobal} disabled={histLoading}
              style={{ padding: '8px 16px', borderRadius: 8, border: `1px solid ${C.g200}`, background: '#fff', color: C.navy, fontWeight: 600, fontSize: 13, cursor: 'pointer', height: 36, opacity: histLoading ? 0.6 : 1 }}>
              ↻ Actualizar
            </button>
            {histGlobal.length > 0 && (
              <button onClick={exportarExcel}
                style={{ padding: '8px 20px', borderRadius: 8, border: `1px solid ${C.navy}`, background: '#fff', color: C.navy, fontWeight: 600, fontSize: 13, cursor: 'pointer', height: 36 }}>
                ⬇ Exportar Excel
              </button>
            )}
          </div>

          {histLoading ? (
            <div style={{ padding: 20, textAlign: 'center', color: C.g400 }}>Cargando historial...</div>
          ) : histGlobal.length === 0 ? (
            <div style={{ padding: 20, textAlign: 'center', color: C.g400 }}>No se encontraron registros</div>
          ) : (
            <>
              <div style={{ fontSize: 12, color: C.g400, marginBottom: 8 }}>{histOrdenado.length} registro{histOrdenado.length !== 1 ? 's' : ''}</div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ borderBottom: `2px solid ${C.g200}` }}>
                      {[
                        { key: 'Codigo', label: 'Habitación' },
                        { key: 'Planta', label: 'Planta' },
                        { key: 'TipoOcupante', label: 'Tipo' },
                        { key: 'NombreCompleto', label: 'Nombre' },
                        { key: 'Matricula', label: 'Matrícula / ID' },
                        { key: 'Empresa', label: 'Empresa' },
                        { key: 'FechaCheckIn', label: 'Check-in' },
                        { key: 'FechaCheckOut', label: 'Check-out' },
                        { key: 'Activo', label: 'Estado' },
                      ].map(col => (
                        <th key={col.key} style={{ ...thS, cursor: 'pointer', userSelect: 'none' }} onClick={() => toggleSort(col.key)}>
                          {col.label}{sortIcon(col.key)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {histOrdenado.map(h => (
                      <tr key={h.OcupanteId} onClick={() => abrirDetalle(h)} style={{ borderBottom: `1px solid ${C.g100}`, cursor: 'pointer', transition: 'background 0.15s' }} onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'} onMouseLeave={e => e.currentTarget.style.background = ''}>
                        <td style={tdS}><span style={{ fontWeight: 600 }}>{h.Codigo}</span></td>
                        <td style={tdS}>{h.Planta} · {h.Tipo}</td>
                        <td style={tdS}>
                          <span style={{ padding: '2px 10px', borderRadius: 12, fontSize: 11, fontWeight: 600,
                            background: (h.TipoOcupante || 'Alumno') === 'Alumno' ? '#dbeafe' : '#fef3c7',
                            color: (h.TipoOcupante || 'Alumno') === 'Alumno' ? '#1d4ed8' : '#92400e' }}>
                            {h.TipoOcupante || 'Alumno'}
                          </span>
                        </td>
                        <td style={tdS}>{h.NombreCompleto}</td>
                        <td style={tdS}>{h.Matricula}</td>
                        <td style={tdS}>{h.Empresa || '-'}</td>
                        <td style={tdS}>{fmtFecha(h.FechaCheckIn, true)}</td>
                        <td style={tdS}>{h.FechaCheckOut ? fmtFecha(h.FechaCheckOut, true) : '-'}</td>
                        <td style={tdS}>
                          {h.Activo ? (
                            <span style={{ background: '#dcfce7', color: '#16a34a', padding: '2px 10px', borderRadius: 12, fontSize: 11, fontWeight: 600 }}>Hospedado</span>
                          ) : (
                            <span style={{ background: C.g100, color: C.g500, padding: '2px 10px', borderRadius: 12, fontSize: 11, fontWeight: 600 }}>Finalizado</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* ==================== VISTA DASHBOARD ==================== */}
      {vistaActiva === 'dashboard' && (
        <div>
          {dashLoading ? (
            <div style={{ padding: 40, textAlign: 'center', color: C.g400 }}>Cargando estadísticas...</div>
          ) : !dashData ? (
            <div style={{ padding: 40, textAlign: 'center' }}>
              <div style={{ color: C.g400, marginBottom: 12 }}>Sin datos disponibles</div>
              <button onClick={() => cargarDashboard()} style={{ padding: '8px 20px', borderRadius: 8, border: 'none', background: C.navy, color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
                Reintentar
              </button>
            </div>
          ) : (() => {
            const r = dashData.resumen || {}
            const pctOcupacion = r.CapacidadTotal ? Math.round((r.OcupacionActual / r.CapacidadTotal) * 100) : 0
            return (
              <>
                {/* Selector de período */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 20, alignItems: 'center' }}>
                  <span style={{ fontSize: 13, color: C.g500, fontWeight: 500 }}>Período:</span>
                  {[7, 30, 90].map(d => (
                    <button key={d} onClick={() => { setDashDias(d); cargarDashboard(d) }}
                      style={{ padding: '6px 16px', borderRadius: 20, border: `1px solid ${dashDias === d ? C.navy : C.g200}`,
                        background: dashDias === d ? C.navy : '#fff', color: dashDias === d ? '#fff' : C.g600,
                        fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                      {d} días
                    </button>
                  ))}
                  <button onClick={() => cargarDashboard()} disabled={dashLoading}
                    style={{ padding: '6px 16px', borderRadius: 20, border: `1px solid ${C.g200}`, background: '#fff', color: C.navy,
                      fontSize: 12, fontWeight: 600, cursor: 'pointer', marginLeft: 8, opacity: dashLoading ? 0.6 : 1 }}>
                    ↻ Actualizar
                  </button>
                </div>

                {/* KPIs principales */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 24 }}>
                  {[
                    { label: 'Hospedados ahora', value: r.HospedadosActuales || 0, color: C.disponible },
                    { label: 'Alumnos activos', value: r.AlumnosActivos || 0, color: C.hombres },
                    { label: 'Operadores activos', value: r.OperadoresActivos || 0, color: C.parcial },
                    { label: '% Ocupación', value: `${pctOcupacion}%`, color: pctOcupacion > 80 ? C.mantenimiento : pctOcupacion > 50 ? C.parcial : C.disponible },
                    { label: 'Capacidad total', value: `${r.OcupacionActual || 0}/${r.CapacidadTotal || 0}`, color: C.navy },
                    { label: 'Estancia promedio', value: `${(dashData.promedioEstanciaDias || 0).toFixed(1)} días`, color: C.g700 },
                    { label: 'En mantenimiento', value: r.HabitacionesMantenimiento || 0, color: C.mantenimiento },
                    { label: 'Total histórico', value: r.TotalHistorico || 0, color: C.g600 },
                  ].map(s => (
                    <div key={s.label} style={{ background: '#fff', borderRadius: 10, padding: '14px 18px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', borderLeft: `4px solid ${s.color}` }}>
                      <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</div>
                      <div style={{ fontSize: 11, color: C.g500, fontWeight: 500, marginTop: 2 }}>{s.label}</div>
                    </div>
                  ))}
                </div>

                {/* Gráfica de check-ins por día */}
                <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 6px rgba(0,0,0,0.06)', marginBottom: 20 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, color: C.navy, marginBottom: 16 }}>Check-ins por día (últimos {dashDias} días)</h3>
                  {(!dashData.checkinsPorDia || dashData.checkinsPorDia.length === 0) ? (
                    <div style={{ padding: 20, textAlign: 'center', color: C.g400, fontSize: 13 }}>Sin registros en este período</div>
                  ) : (() => {
                    const datos = dashData.checkinsPorDia
                    const maxVal = Math.max(...datos.map(d => d.Total), 1)
                    const barW = Math.max(Math.floor(700 / datos.length) - 4, 8)
                    const chartH = 180
                    return (
                      <div style={{ overflowX: 'auto' }}>
                        <svg width={Math.max(datos.length * (barW + 4) + 60, 300)} height={chartH + 40} style={{ display: 'block' }}>
                          {/* Grid lines */}
                          {[0, 0.25, 0.5, 0.75, 1].map(pct => (
                            <g key={pct}>
                              <line x1={40} y1={chartH - pct * chartH + 10} x2={datos.length * (barW + 4) + 50} y2={chartH - pct * chartH + 10} stroke={C.g100} strokeWidth={1} />
                              <text x={36} y={chartH - pct * chartH + 14} textAnchor="end" fontSize={9} fill={C.g400}>{Math.round(maxVal * pct)}</text>
                            </g>
                          ))}
                          {/* Barras */}
                          {datos.map((d, i) => {
                            const x = 44 + i * (barW + 4)
                            const hAlumnos = (d.Alumnos / maxVal) * chartH
                            const hOps = (d.Operadores / maxVal) * chartH
                            const showLabel = datos.length <= 15 || i % Math.ceil(datos.length / 15) === 0
                            return (
                              <g key={d.Fecha}>
                                <rect x={x} y={chartH - hAlumnos - hOps + 10} width={barW} height={hOps} rx={2} fill={C.parcial} />
                                <rect x={x} y={chartH - hAlumnos + 10} width={barW} height={hAlumnos} rx={2} fill={C.hombres} />
                                {d.Total > 0 && <text x={x + barW / 2} y={chartH - hAlumnos - hOps + 6} textAnchor="middle" fontSize={8} fill={C.g600}>{d.Total}</text>}
                                {showLabel && <text x={x + barW / 2} y={chartH + 24} textAnchor="middle" fontSize={8} fill={C.g400} transform={`rotate(-45, ${x + barW / 2}, ${chartH + 24})`}>{d.Fecha.slice(5)}</text>}
                              </g>
                            )
                          })}
                        </svg>
                        <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 11, color: C.g500 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><div style={{ width: 12, height: 12, borderRadius: 3, background: C.hombres }} /> Alumnos</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><div style={{ width: 12, height: 12, borderRadius: 3, background: C.parcial }} /> Operadores</div>
                        </div>
                      </div>
                    )
                  })()}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  {/* Top habitaciones */}
                  <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 6px rgba(0,0,0,0.06)' }}>
                    <h3 style={{ fontSize: 15, fontWeight: 600, color: C.navy, marginBottom: 12 }}>Top habitaciones más usadas</h3>
                    {(dashData.topHabitaciones || []).length === 0 ? (
                      <div style={{ padding: 16, textAlign: 'center', color: C.g400, fontSize: 13 }}>Sin datos</div>
                    ) : (
                      <div>
                        {dashData.topHabitaciones.map((h, i) => {
                          const maxUsos = dashData.topHabitaciones[0]?.TotalUsos || 1
                          return (
                            <div key={h.Codigo} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                              <span style={{ fontSize: 11, color: C.g400, width: 20, textAlign: 'right' }}>{i + 1}.</span>
                              <span style={{ fontSize: 13, fontWeight: 600, color: C.g800, width: 60 }}>{h.Codigo}</span>
                              <div style={{ flex: 1, background: C.g100, borderRadius: 4, height: 20, overflow: 'hidden' }}>
                                <div style={{ width: `${(h.TotalUsos / maxUsos) * 100}%`, height: '100%', background: C.navy, borderRadius: 4, transition: 'width 0.5s' }} />
                              </div>
                              <span style={{ fontSize: 12, fontWeight: 600, color: C.navy, width: 30, textAlign: 'right' }}>{h.TotalUsos}</span>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  {/* Por empresa */}
                  <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 6px rgba(0,0,0,0.06)' }}>
                    <h3 style={{ fontSize: 15, fontWeight: 600, color: C.navy, marginBottom: 12 }}>Ocupación por empresa</h3>
                    {(dashData.porEmpresa || []).length === 0 ? (
                      <div style={{ padding: 16, textAlign: 'center', color: C.g400, fontSize: 13 }}>Sin datos</div>
                    ) : (
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                        <thead>
                          <tr style={{ borderBottom: `2px solid ${C.g200}` }}>
                            <th style={{ ...thS }}>Empresa</th>
                            <th style={{ ...thS, textAlign: 'center' }}>Activos</th>
                            <th style={{ ...thS, textAlign: 'center' }}>Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dashData.porEmpresa.map(e => (
                            <tr key={e.Empresa} style={{ borderBottom: `1px solid ${C.g100}` }}>
                              <td style={tdS}><span style={{ fontWeight: 600 }}>{e.Empresa}</span></td>
                              <td style={{ ...tdS, textAlign: 'center' }}>
                                {e.Activos > 0 && <span style={{ background: '#dcfce7', color: '#16a34a', padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 600 }}>{e.Activos}</span>}
                                {!e.Activos && <span style={{ color: C.g400 }}>0</span>}
                              </td>
                              <td style={{ ...tdS, textAlign: 'center', fontWeight: 600 }}>{e.Total}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>

                {/* Ocupación por generación */}
                <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 6px rgba(0,0,0,0.06)', marginTop: 20 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, color: C.navy, marginBottom: 12 }}>Ocupación por generación (Alumnos)</h3>
                  {(dashData.porGeneracion || []).length === 0 ? (
                    <div style={{ padding: 16, textAlign: 'center', color: C.g400, fontSize: 13 }}>Sin alumnos registrados</div>
                  ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                      <thead>
                        <tr style={{ borderBottom: `2px solid ${C.g200}` }}>
                          <th style={{ ...thS }}>Generación</th>
                          <th style={{ ...thS, textAlign: 'center' }}>Activos</th>
                          <th style={{ ...thS, textAlign: 'center' }}>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dashData.porGeneracion.map(g => (
                          <tr key={g.Generacion} style={{ borderBottom: `1px solid ${C.g100}` }}>
                            <td style={tdS}><span style={{ fontWeight: 600 }}>{g.Generacion}</span></td>
                            <td style={{ ...tdS, textAlign: 'center' }}>
                              {g.Activos > 0 ? <span style={{ background: '#dcfce7', color: '#16a34a', padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 600 }}>{g.Activos}</span> : <span style={{ color: C.g400 }}>0</span>}
                            </td>
                            <td style={{ ...tdS, textAlign: 'center', fontWeight: 600 }}>{g.Total}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </>
            )
          })()}
        </div>
      )}

      {/* ==================== MODAL DETALLE HABITACIÓN ==================== */}
      {showModal && selected && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}
          onClick={() => { setShowModal(false); setShowCheckin(false) }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: 28, width: 520, maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h3 style={{ fontSize: 20, fontWeight: 700, color: C.navy, margin: 0 }}>{selected.Codigo}</h3>
                <span style={{ fontSize: 12, color: C.g500 }}>Planta {selected.Planta} · {selected.Tipo}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, color: '#fff',
                  background: estadoColor(selected.Estado, selected.OcupantesActuales, selected.Capacidad) }}>
                  {estadoLabel(selected.Estado, selected.OcupantesActuales, selected.Capacidad)}
                </span>
                <button onClick={() => { setShowModal(false); setShowCheckin(false) }}
                  style={{ background: 'none', border: 'none', fontSize: 22, color: C.g400, cursor: 'pointer' }}>✕</button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
              <div style={{ background: C.g50, borderRadius: 8, padding: 12, textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: C.navy }}>{selected.OcupantesActuales}/{selected.Capacidad}</div>
                <div style={{ fontSize: 11, color: C.g500 }}>Ocupantes</div>
              </div>
              <div style={{ background: C.g50, borderRadius: 8, padding: 12, textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: selected.Tipo === 'Mujeres' ? C.mujeres : C.hombres }}>
                  {selected.Tipo === 'Mujeres' ? '♀' : '♂'}
                </div>
                <div style={{ fontSize: 11, color: C.g500 }}>{selected.Tipo}</div>
              </div>
            </div>

            {(ocupMap[selected.DormitorioId] || []).length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <h4 style={{ fontSize: 13, fontWeight: 600, color: C.g700, marginBottom: 8 }}>Ocupantes actuales</h4>
                {(ocupMap[selected.DormitorioId] || []).map(o => (
                  <div key={o.OcupanteId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    background: C.g50, borderRadius: 8, padding: '8px 12px', marginBottom: 6 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: C.g800 }}>{o.NombreCompleto}</div>
                      <div style={{ fontSize: 11, color: C.g500 }}>{o.Matricula} · {o.Empresa || '-'} · Cama {o.Cama || '?'} · Desde {fmtFecha(o.FechaCheckIn)}{o.FechaFinEstancia ? ` → ${fmtFecha(o.FechaFinEstancia)}` : ''}</div>
                    </div>
                    <button onClick={() => handleCheckout(o)}
                      style={{ background: C.mantenimiento, color: '#fff', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
                      Check-out
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
              {selected.Estado !== 'Mantenimiento' && selected.OcupantesActuales < selected.Capacidad && (
                <button onClick={() => setShowCheckin(true)}
                  style={{ background: C.disponible, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                  + Check-in
                </button>
              )}
              {selected.Estado !== 'Mantenimiento' ? (
                <button onClick={() => handleEstadoChange('Mantenimiento')}
                  style={{ background: C.mantenimiento, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                  Marcar Mantenimiento
                </button>
              ) : (
                <button onClick={() => handleEstadoChange('Disponible')}
                  style={{ background: C.disponible, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                  Marcar Disponible
                </button>
              )}
            </div>

            {/* ===== CHECK-IN DUAL: ALUMNO / OPERADOR ===== */}
            {showCheckin && (
              <div style={{ background: '#f0fdf4', borderRadius: 10, padding: 16 }}>
                {/* Plan de estancia */}
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: C.g600, marginBottom: 4, display: 'block' }}>Plan de estancia *</label>
                  <select value={planSeleccionado} onChange={e => setPlanSeleccionado(e.target.value)}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: `1px solid ${C.g200}`, fontSize: 13, background: '#fff' }}>
                    <option value="">— Seleccionar plan —</option>
                    {planesEstancia.map(p => <option key={p.PlanEstanciaId} value={p.PlanEstanciaId}>{p.Nombre} ({p.DuracionSemanas ? `${p.DuracionSemanas} sem` : `${p.DuracionDias}d`})</option>)}
                  </select>
                </div>
                {/* Toggle tipo */}
                <div style={{ display: 'flex', gap: 0, marginBottom: 12, borderRadius: 8, overflow: 'hidden', border: `1px solid ${C.g200}` }}>
                  <button onClick={() => { setTipoCheckin('alumno'); setBusqOperador('') }}
                    style={{ flex: 1, padding: '8px 0', border: 'none', fontWeight: 600, fontSize: 13, cursor: 'pointer',
                      background: tipoCheckin === 'alumno' ? C.navy : '#fff', color: tipoCheckin === 'alumno' ? '#fff' : C.g600 }}>
                    Alumno
                  </button>
                  <button onClick={() => { setTipoCheckin('operador'); setBusqueda('') }}
                    style={{ flex: 1, padding: '8px 0', border: 'none', fontWeight: 600, fontSize: 13, cursor: 'pointer',
                      background: tipoCheckin === 'operador' ? C.navy : '#fff', color: tipoCheckin === 'operador' ? '#fff' : C.g600 }}>
                    Operador del grupo
                  </button>
                </div>

                {/* ---- ALUMNO ---- */}
                {tipoCheckin === 'alumno' && (
                  <>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                      <select value={filtroGen} onChange={e => cargarAlumnos(e.target.value)}
                        style={{ padding: '8px 10px', borderRadius: 8, border: `1px solid ${C.g200}`, fontSize: 13, background: '#fff', minWidth: 160 }}>
                        <option value="">— Generación —</option>
                        {generaciones.map(g => { const num = (g.Nombre || g).replace(/\D/g, ''); return <option key={g.GeneracionId || num} value={num}>{g.Nombre || g}</option> })}
                      </select>
                      {resultados.length > 0 && (
                        <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Filtrar por nombre..."
                          style={{ flex: 1, padding: '8px 12px', borderRadius: 8, border: `1px solid ${C.g200}`, fontSize: 13 }} />
                      )}
                    </div>
                    {buscando && <div style={{ fontSize: 12, color: C.g400 }}>Cargando alumnos...</div>}
                    {!filtroGen && !buscando && <div style={{ fontSize: 12, color: C.g400 }}>Selecciona una generación</div>}
                    {filtroGen && !buscando && alumnosFiltrados.length === 0 && <div style={{ fontSize: 12, color: C.g400 }}>No hay alumnos disponibles</div>}
                    {alumnosFiltrados.length > 0 && (
                      <div>
                        <div style={{ fontSize: 11, color: C.g400, marginBottom: 6 }}>{alumnosFiltrados.length} alumno{alumnosFiltrados.length !== 1 ? 's' : ''}</div>
                        <div style={{ maxHeight: 240, overflowY: 'auto' }}>
                          {alumnosFiltrados.map(a => (
                            <div key={a.Id} onClick={() => handleCheckin(a)}
                              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: 6,
                                background: '#fff', marginBottom: 4, cursor: 'pointer', border: `1px solid ${C.g200}` }}>
                              <div>
                                <div style={{ fontSize: 13, fontWeight: 600, color: C.g800 }}>{a.NombreCompleto}</div>
                                <div style={{ fontSize: 11, color: C.g500 }}>{a.Matricula} · {a.Empresa}</div>
                              </div>
                              <span style={{ fontSize: 11, color: C.disponible, fontWeight: 600 }}>Asignar</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* ---- OPERADOR DEL GRUPO ---- */}
                {tipoCheckin === 'operador' && (
                  <>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                      <select value={filtroEmpresa} onChange={e => cargarOperadores(e.target.value)}
                        style={{ padding: '8px 10px', borderRadius: 8, border: `1px solid ${C.g200}`, fontSize: 13, background: '#fff', minWidth: 140 }}>
                        <option value="">— Todas las empresas —</option>
                        {empresas.map(emp => <option key={emp.id} value={emp.id}>{emp.nombre}</option>)}
                      </select>
                      <input value={busqOperador} onChange={e => setBusqOperador(e.target.value)} placeholder="Filtrar por nombre..."
                        style={{ flex: 1, padding: '8px 12px', borderRadius: 8, border: `1px solid ${C.g200}`, fontSize: 13 }} />
                    </div>
                    {cargandoOps && <div style={{ fontSize: 12, color: C.g400 }}>Cargando operadores...</div>}
                    {!cargandoOps && operadoresFiltrados.length === 0 && <div style={{ fontSize: 12, color: C.g400 }}>No hay operadores disponibles</div>}
                    {operadoresFiltrados.length > 0 && (
                      <div>
                        <div style={{ fontSize: 11, color: C.g400, marginBottom: 6 }}>{operadoresFiltrados.length} operador{operadoresFiltrados.length !== 1 ? 'es' : ''}</div>
                        <div style={{ maxHeight: 240, overflowY: 'auto' }}>
                          {operadoresFiltrados.map(o => (
                            <div key={o.Id} onClick={() => handleCheckin(o)}
                              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: 6,
                                background: '#fff', marginBottom: 4, cursor: 'pointer', border: `1px solid ${C.g200}` }}>
                              <div>
                                <div style={{ fontSize: 13, fontWeight: 600, color: C.g800 }}>{o.NombreCompleto}</div>
                                <div style={{ fontSize: 11, color: C.g500 }}>ID: {o.Matricula} · {o.Empresa}</div>
                              </div>
                              <span style={{ fontSize: 11, color: C.disponible, fontWeight: 600 }}>Asignar</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== MODAL DETALLE PERSONA ==================== */}
      {detallePersona && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000 }}
          onClick={() => setDetallePersona(null)}>
          <div style={{ background: '#fff', borderRadius: 16, padding: 28, width: 520, maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: C.navy, margin: 0 }}>{detallePersona.NombreCompleto}</h3>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 4 }}>
                  <span style={{ padding: '2px 10px', borderRadius: 12, fontSize: 11, fontWeight: 600,
                    background: (detallePersona.TipoOcupante || 'Alumno') === 'Alumno' ? '#dbeafe' : '#fef3c7',
                    color: (detallePersona.TipoOcupante || 'Alumno') === 'Alumno' ? '#1d4ed8' : '#92400e' }}>
                    {detallePersona.TipoOcupante || 'Alumno'}
                  </span>
                  <span style={{ fontSize: 12, color: C.g500 }}>{detallePersona.Codigo} · {detallePersona.Empresa}</span>
                </div>
              </div>
              <button onClick={() => setDetallePersona(null)}
                style={{ background: 'none', border: 'none', fontSize: 22, color: C.g400, cursor: 'pointer' }}>✕</button>
            </div>

            {/* Info de hospedaje */}
            <div style={{ background: C.g50, borderRadius: 10, padding: 14, marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: C.g700, marginBottom: 8 }}>Hospedaje</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <InfoItem label="Habitación" value={detallePersona.Codigo} />
                <InfoItem label="Matrícula / No. Empleado" value={detallePersona.Matricula} />
                <InfoItem label="Check-in" value={fmtFecha(detallePersona.FechaCheckIn, true)} />
                <InfoItem label="Check-out" value={detallePersona.FechaCheckOut ? fmtFecha(detallePersona.FechaCheckOut, true) : 'Hospedado actualmente'} />
              </div>
            </div>

            {/* Detalle de estancia, kit, inspección y firmas */}
            {detallePersona._ocupante && (() => {
              const o = detallePersona._ocupante
              return (
                <>
                  {/* Estancia */}
                  <div style={{ background: '#f0fdf4', borderRadius: 10, padding: 14, marginBottom: 16 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#16a34a', marginBottom: 8 }}>Estancia</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                      <InfoItem label="Cama" value={o.Cama ? `Cama ${o.Cama}` : '-'} />
                      <InfoItem label="Plan" value={o.PlanNombre || '-'} />
                      <InfoItem label="Duración" value={o.PlanSemanas ? `${o.PlanSemanas} semanas` : o.PlanDias ? `${o.PlanDias} días` : '-'} />
                      <InfoItem label="Fin estancia" value={o.FechaFinEstancia ? fmtFecha(o.FechaFinEstancia) : '-'} />
                      <InfoItem label="Observaciones entrada" value={o.Observaciones || '-'} />
                    </div>
                  </div>

                  {/* Kit de ropa de cama */}
                  {o.kit && o.kit.length > 0 && (
                    <div style={{ background: '#eff6ff', borderRadius: 10, padding: 14, marginBottom: 16 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#2563eb', marginBottom: 8 }}>Kit de ropa de cama</div>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                        <thead><tr style={{ background: '#dbeafe' }}>
                          <th style={{ ...thS, color: '#2563eb' }}>Pieza</th>
                          <th style={{ ...thS, textAlign: 'center', color: '#2563eb' }}>Entregadas</th>
                          <th style={{ ...thS, textAlign: 'center', color: '#2563eb' }}>Devueltas</th>
                        </tr></thead>
                        <tbody>
                          {o.kit.map(k => (
                            <tr key={k.KitId} style={{ borderBottom: '1px solid #bfdbfe' }}>
                              <td style={tdS}>{k.Pieza}</td>
                              <td style={{ ...tdS, textAlign: 'center' }}>{k.CantidadEntregada}</td>
                              <td style={{ ...tdS, textAlign: 'center', color: k.CantidadDevuelta != null ? (k.CantidadDevuelta < k.CantidadEntregada ? '#dc2626' : '#16a34a') : C.g400 }}>
                                {k.CantidadDevuelta != null ? k.CantidadDevuelta : '-'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Inspección de salida */}
                  {!o.Activo && (
                    <div style={{ background: '#fff7ed', borderRadius: 10, padding: 14, marginBottom: 16 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#c2410c', marginBottom: 8 }}>Inspección de salida</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 8 }}>
                        <InfoItem label="Cama" value={o.InspeccionCama || '-'} />
                        <InfoItem label="Muebles" value={o.InspeccionMuebles || '-'} />
                        <InfoItem label="Infraestructura" value={o.InspeccionInfraestructura || '-'} />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                        <InfoItem label="Sin pertenencias" value={o.SinPertenencias ? 'Sí' : 'No'} />
                        <InfoItem label="Limpieza finalizada" value={o.LimpiezaFinalizada ? 'Sí' : 'No'} />
                        <InfoItem label="Observaciones salida" value={o.ObservacionesSalida || '-'} />
                      </div>
                    </div>
                  )}

                  {/* Firmas */}
                  {(o.FirmaCheckin || o.FirmaCheckout) && (
                    <div style={{ background: C.g50, borderRadius: 10, padding: 14, marginBottom: 16 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: C.g700, marginBottom: 8 }}>Firmas</div>
                      <div style={{ display: 'grid', gridTemplateColumns: o.FirmaCheckin && o.FirmaCheckout ? '1fr 1fr' : '1fr', gap: 12 }}>
                        {o.FirmaCheckin && (
                          <div>
                            <div style={{ fontSize: 10, color: C.g400, textTransform: 'uppercase', marginBottom: 4 }}>Check-in</div>
                            <img src={o.FirmaCheckin} alt="Firma check-in" style={{ width: '100%', maxHeight: 100, objectFit: 'contain', border: `1px solid ${C.g200}`, borderRadius: 6, background: '#fff' }} />
                          </div>
                        )}
                        {o.FirmaCheckout && (
                          <div>
                            <div style={{ fontSize: 10, color: C.g400, textTransform: 'uppercase', marginBottom: 4 }}>Check-out</div>
                            <img src={o.FirmaCheckout} alt="Firma check-out" style={{ width: '100%', maxHeight: 100, objectFit: 'contain', border: `1px solid ${C.g200}`, borderRadius: 6, background: '#fff' }} />
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )
            })()}

            {/* Info personal */}
            {detalleCargando && <div style={{ padding: 16, textAlign: 'center', color: C.g400, fontSize: 13 }}>Cargando información...</div>}
            {detallePersona._detalle && (detallePersona.TipoOcupante || 'Alumno') === 'Alumno' && (() => {
              const d = detallePersona._detalle
              return (
                <div style={{ background: '#eff6ff', borderRadius: 10, padding: 14 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#1d4ed8', marginBottom: 8 }}>Información del Alumno</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <InfoItem label="Nombre" value={d.NombreCompleto} />
                    <InfoItem label="Matrícula" value={d.Matricula} />
                    <InfoItem label="Empresa" value={d.Empresa} />
                    <InfoItem label="CURP" value={d.CURP} />
                    <InfoItem label="Teléfono" value={d.Telefono} />
                    <InfoItem label="Correo" value={d.Correo} />
                    <InfoItem label="Sexo" value={d.Sexo} />
                    <InfoItem label="Fecha Nacimiento" value={fmtFecha(d.FechaNacimiento)} />
                    <InfoItem label="Fecha Ingreso" value={fmtFecha(d.FechaIngreso)} />
                    <InfoItem label="Fecha Egreso" value={fmtFecha(d.FechaEgreso)} />
                  </div>
                </div>
              )
            })()}
            {detallePersona._detalle && (detallePersona.TipoOcupante || 'Alumno') === 'Operador' && (() => {
              const d = detallePersona._detalle
              return (
                <div style={{ background: '#fefce8', borderRadius: 10, padding: 14 }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 10 }}>
                    {d.FotoUrl && <img src={d.FotoUrl} alt="" style={{ width: 64, height: 64, borderRadius: 8, objectFit: 'cover', border: `2px solid ${C.g200}` }} />}
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#92400e', marginBottom: 4 }}>Información del Operador</div>
                      <div style={{ fontSize: 12, color: C.g500 }}>{d.Empresa} · {d.DivisionNombre}</div>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <InfoItem label="Nombre" value={d.NombreCompleto} />
                    <InfoItem label="No. Empleado" value={d.NumeroEmpleadoCompuesto} />
                    <InfoItem label="CURP" value={d.CURP} />
                    <InfoItem label="Edad" value={d.Edad ? `${d.Edad} años` : null} />
                    <InfoItem label="Fecha Nacimiento" value={fmtFecha(d.FechaNacimiento)} />
                    <InfoItem label="Fecha Ingreso" value={fmtFecha(d.FechaIngreso)} />
                    <InfoItem label="Antigüedad" value={d.AntiguedadYears != null ? `${d.AntiguedadYears}a ${d.AntiguedadMonths || 0}m` : null} />
                    <InfoItem label="Teléfono Móvil" value={d.TelefonoMovil} />
                    <InfoItem label="Tel. Casa" value={d.TelefonoCasa} />
                    <InfoItem label="Tel. Emergencia" value={d.TelefonoContactoEmergencia} />
                    <InfoItem label="Licencia" value={d.LicenciaNumero} />
                    <InfoItem label="Tipo Licencia" value={d.LicenciaTipoNombre} />
                    <InfoItem label="Venc. Licencia" value={fmtFecha(d.LicenciaVencimientoFecha)} />
                    <InfoItem label="Área" value={d.AreaNombre} />
                    <InfoItem label="Unidad Negocio" value={d.UnidadNegocioNombre} />
                    <InfoItem label="Unidad Operativa" value={d.UnidadOperativaNombre} />
                    <InfoItem label="Terminal" value={d.TerminalNombre} />
                    <InfoItem label="Plaza" value={d.PlazaNombre} />
                  </div>
                </div>
              )
            })()}
          </div>
        </div>
      )}

      {/* Modal confirmación check-in con kit editable */}
      {checkinResult && checkinResult.kit && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: 28, width: '95%', maxWidth: 440 }}>
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: '0 0 4px', fontSize: 18, color: C.navy }}>Entrega de kit de ropa de cama</h3>
              <p style={{ margin: 0, fontSize: 13, color: C.g500 }}>{checkinResult.NombreCompleto} — Cama {checkinResult.Cama}</p>
              {checkinResult.FechaFinEstancia && <p style={{ margin: '4px 0 0', fontSize: 12, color: C.g400 }}>Estancia hasta: {fmtFecha(checkinResult.FechaFinEstancia)}</p>}
            </div>
            <div style={{ marginBottom: 8, fontSize: 12, color: C.g500 }}>Ajusta las cantidades según lo que se entrega al ocupante:</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, marginBottom: 16 }}>
              <thead><tr style={{ background: C.g50 }}>
                <th style={{ ...thS }}>Pieza</th>
                <th style={{ ...thS, textAlign: 'center' }}>Cantidad</th>
              </tr></thead>
              <tbody>
                {checkinResult.kit.map((k, i) => (
                  <tr key={k.KitId} style={{ borderBottom: `1px solid ${C.g100}` }}>
                    <td style={{ ...tdS }}>{k.Pieza}</td>
                    <td style={{ ...tdS, textAlign: 'center' }}>
                      <input type="number" min={0} max={9} value={k.CantidadEntregada}
                        onChange={e => {
                          const updated = { ...checkinResult, kit: checkinResult.kit.map((item, j) => j === i ? { ...item, CantidadEntregada: parseInt(e.target.value) || 0 } : item) }
                          setCheckinResult(updated)
                        }}
                        style={{ width: 50, textAlign: 'center', border: `1px solid ${C.g200}`, borderRadius: 4, padding: '2px 4px' }} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <FirmaPad canvasRef={firmaCheckinRef} label="Firma del ocupante (conformidad)" />
            <button onClick={async () => {
              const firma = getCanvasData(firmaCheckinRef)
              await updateKitRopaCama(checkinResult.OcupanteId, checkinResult.kit.map(k => ({ KitId: k.KitId, CantidadEntregada: k.CantidadEntregada })), firma)
              setCheckinResult(null)
              setShowModal(false)
            }}
              style={{ width: '100%', background: C.navy, color: '#fff', border: 'none', borderRadius: 8, padding: '10px 0', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
              Confirmar entrega
            </button>
          </div>
        </div>
      )}

      {/* Modal de inspección check-out */}
      {checkoutOcupante && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: 28, width: '95%', maxWidth: 540, maxHeight: '90vh', overflow: 'auto' }}>
            <h3 style={{ margin: '0 0 4px', fontSize: 18 }}>Check-out: {checkoutOcupante.NombreCompleto}</h3>
            <p style={{ margin: '0 0 16px', fontSize: 12, color: C.g500 }}>{checkoutOcupante.Matricula} · Hab. {checkoutOcupante.CodigoHabitacion || ''}</p>

            {/* Kit de ropa de cama */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Devolución de kit de ropa de cama</div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead><tr style={{ background: C.g50 }}>
                  <th style={{ ...thS }}>Pieza</th>
                  <th style={{ ...thS, textAlign: 'center' }}>Entregadas</th>
                  <th style={{ ...thS, textAlign: 'center' }}>Devueltas</th>
                </tr></thead>
                <tbody>
                  {checkoutKit.map((k, i) => (
                    <tr key={k.KitId} style={{ borderBottom: `1px solid ${C.g100}` }}>
                      <td style={{ ...tdS }}>{k.Pieza}</td>
                      <td style={{ ...tdS, textAlign: 'center' }}>{k.CantidadEntregada}</td>
                      <td style={{ ...tdS, textAlign: 'center' }}>
                        <input type="number" min={0} max={k.CantidadEntregada} value={k.CantidadDevuelta}
                          onChange={e => { const v = [...checkoutKit]; v[i] = { ...v[i], CantidadDevuelta: parseInt(e.target.value) || 0 }; setCheckoutKit(v) }}
                          style={{ width: 50, textAlign: 'center', border: `1px solid ${C.g200}`, borderRadius: 4, padding: '2px 4px' }} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Inspección de habitación */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Inspección de habitación</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                {[['InspeccionCama', 'Cama'], ['InspeccionMuebles', 'Muebles'], ['InspeccionInfraestructura', 'Infraestructura']].map(([key, label]) => (
                  <div key={key}>
                    <label style={{ fontSize: 11, color: C.g500, display: 'block', marginBottom: 4 }}>{label}</label>
                    <select value={checkoutInsp[key]} onChange={e => setCheckoutInsp(p => ({ ...p, [key]: e.target.value }))}
                      style={{ width: '100%', padding: '6px 8px', border: `1px solid ${C.g200}`, borderRadius: 6, fontSize: 12 }}>
                      <option>Sin daños</option>
                      <option>Daño leve</option>
                      <option>Daño moderado</option>
                      <option>Daño severo</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            {/* Verificación de limpieza */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Verificación de limpieza</div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, marginBottom: 6, cursor: 'pointer' }}>
                <input type="checkbox" checked={checkoutInsp.SinPertenencias} onChange={e => setCheckoutInsp(p => ({ ...p, SinPertenencias: e.target.checked }))} />
                Sin pertenencias personales
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, cursor: 'pointer' }}>
                <input type="checkbox" checked={checkoutInsp.LimpiezaFinalizada} onChange={e => setCheckoutInsp(p => ({ ...p, LimpiezaFinalizada: e.target.checked }))} />
                Limpieza finalizada
              </label>
            </div>

            {/* Observaciones */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 11, color: C.g500, display: 'block', marginBottom: 4 }}>Observaciones de salida</label>
              <textarea value={checkoutInsp.ObservacionesSalida} onChange={e => setCheckoutInsp(p => ({ ...p, ObservacionesSalida: e.target.value }))}
                rows={3} style={{ width: '100%', border: `1px solid ${C.g200}`, borderRadius: 6, padding: '8px 10px', fontSize: 12, resize: 'vertical' }} />
            </div>

            <FirmaPad canvasRef={firmaCheckoutRef} label="Firma del ocupante (conformidad de salida)" />

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setCheckoutOcupante(null)}
                style={{ background: C.g100, color: C.g700, border: 'none', borderRadius: 8, padding: '8px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                Cancelar
              </button>
              <button onClick={confirmarCheckout}
                style={{ background: C.mantenimiento, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                Confirmar Check-out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function InfoItem({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 10, color: '#9ca3af', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.03em' }}>{label}</div>
      <div style={{ fontSize: 13, color: '#1f2937', fontWeight: 500 }}>{value || '-'}</div>
    </div>
  )
}

function FirmaPad({ canvasRef, label = 'Firma del ocupante' }) {
  const drawing = useRef(false)
  const setup = useCallback(canvas => {
    if (!canvas) return
    canvasRef.current = canvas
    const ctx = canvas.getContext('2d')
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#0B2341'
    const getPos = e => {
      const r = canvas.getBoundingClientRect()
      const t = e.touches ? e.touches[0] : e
      return [t.clientX - r.left, t.clientY - r.top]
    }
    const start = e => { e.preventDefault(); drawing.current = true; ctx.beginPath(); ctx.moveTo(...getPos(e)) }
    const move = e => { if (!drawing.current) return; e.preventDefault(); ctx.lineTo(...getPos(e)); ctx.stroke() }
    const end = () => { drawing.current = false }
    canvas.addEventListener('mousedown', start)
    canvas.addEventListener('mousemove', move)
    canvas.addEventListener('mouseup', end)
    canvas.addEventListener('mouseleave', end)
    canvas.addEventListener('touchstart', start, { passive: false })
    canvas.addEventListener('touchmove', move, { passive: false })
    canvas.addEventListener('touchend', end)
  }, [canvasRef])

  const clear = () => {
    const c = canvasRef.current
    if (c) { const ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height) }
  }

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <div style={{ fontSize: 13, fontWeight: 700 }}>{label}</div>
        <button onClick={clear} type="button"
          style={{ background: 'none', border: 'none', color: '#6b7280', fontSize: 11, cursor: 'pointer', textDecoration: 'underline' }}>Limpiar</button>
      </div>
      <canvas ref={setup} width={400} height={120}
        style={{ width: '100%', height: 120, border: '1px solid #e5e7eb', borderRadius: 8, background: '#fafafa', touchAction: 'none', cursor: 'crosshair' }} />
    </div>
  )
}

function getCanvasData(ref) {
  if (!ref.current) return null
  const c = ref.current
  const ctx = c.getContext('2d')
  const px = ctx.getImageData(0, 0, c.width, c.height).data
  const empty = !px.some((v, i) => i % 4 === 3 && v > 0)
  return empty ? null : c.toDataURL('image/png')
}

const thS = { padding: '8px 10px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#6b7280', whiteSpace: 'nowrap' }
const tdS = { padding: '8px 10px', fontSize: 13, verticalAlign: 'middle' }
