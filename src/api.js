const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

function getToken() {
  return typeof window !== 'undefined' ? window.localStorage.getItem('cotizador-token') : null;
}

function authHeaders(extra = {}) {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

async function fetchJson(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}/${path}`, options);
  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('cotizador-token');
      localStorage.removeItem('cotizador-usuario');
      window.location.replace('/login');
      throw new Error('Sesión expirada. Por favor inicia sesión nuevamente.');
    }
    const errorBody = await response.text();
    let message = errorBody;
    let parsedErr = null;
    try {
      parsedErr = JSON.parse(errorBody);
      message = parsedErr.error || errorBody;
    } catch {
      // usar texto plano
    }
    const err = new Error(message);
    if (parsedErr && typeof parsedErr === 'object') Object.assign(err, parsedErr);
    throw err;
  }

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  if (!text) {
    return null;
  }
  return JSON.parse(text);
}

async function postJson(path, body) {
  return fetchJson(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

async function putJson(path, body) {
  return fetchJson(path, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

function readLocalCatalog(key, defaults = []) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [...defaults]
  }
  try {
    const raw = window.localStorage.getItem(`cotizador-${key}`)
    if (!raw) {
      window.localStorage.setItem(`cotizador-${key}`, JSON.stringify(defaults))
      return [...defaults]
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : [...defaults]
  } catch (err) {
    return [...defaults]
  }
}

function writeLocalCatalog(key, items) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return
  }
  window.localStorage.setItem(`cotizador-${key}`, JSON.stringify(items))
}

function nextLocalId(items, idField) {
  return items.reduce((max, item) => {
    const value = Number(item[idField]) || 0
    return value > max ? value : max
  }, 0) + 1
}

function createLocalCatalogItem(key, idField, data) {
  const items = readLocalCatalog(key, [])
  const nextId = nextLocalId(items, idField)
  const nextItem = { ...data, [idField]: nextId }
  items.push(nextItem)
  writeLocalCatalog(key, items)
  return nextItem
}

function updateLocalCatalogItem(key, idField, id, data) {
  const items = readLocalCatalog(key, [])
  const index = items.findIndex((item) => String(item[idField]) === String(id))
  if (index < 0) {
    throw new Error('Registro no encontrado')
  }
  items[index] = { ...items[index], ...data }
  writeLocalCatalog(key, items)
  return items[index]
}

function deleteLocalCatalogItem(key, idField, id) {
  const items = readLocalCatalog(key, [])
  const nextItems = items.filter((item) => String(item[idField]) !== String(id))
  writeLocalCatalog(key, nextItems)
  return { affected: items.length - nextItems.length }
}

async function deleteJson(path) {
  return fetchJson(path, {
    method: 'DELETE',
  });
}

export function getClientes() {
  return fetchJson('catalogos/clientes');
}

export function getCursos() {
  return fetchJson('catalogos/cursos');
}

export function getCursosTodos() {
  return fetchJson('catalogos/cursos?todos=1');
}

export function getCoaches() {
  return fetchJson('catalogos/coaches');
}

export function getCoachesTodos() {
  return fetchJson('catalogos/coaches?todos=1');
}

export function getModalidades() {
  return fetchJson('catalogos/modalidades');
}

export function getConceptos() {
  return fetchJson('catalogos/conceptos');
}

export function getProveedores() {
  return fetchJson('catalogos/proveedores');
}

export function createProveedor(data) {
  return postJson('catalogos/proveedores', data);
}

export function updateProveedor(id, data) {
  return putJson(`catalogos/proveedores/${id}`, data);
}

export function deleteProveedor(id) {
  return deleteJson(`catalogos/proveedores/${id}`);
}

export function getUnidadesNegocio() {
  return fetchJson('catalogos/unidadesnegocio');
}

export function createUnidadNegocio(data) {
  return postJson('catalogos/unidadesnegocio', data);
}

export function updateUnidadNegocio(id, data) {
  return putJson(`catalogos/unidadesnegocio/${id}`, data);
}

export function deleteUnidadNegocio(id) {
  return deleteJson(`catalogos/unidadesnegocio/${id}`);
}

export function getEstados() {
  return fetchJson('catalogos/estados');
}

export function searchParticipantes(search = '') {
  const query = search ? `?search=${encodeURIComponent(search)}` : '';
  return fetchJson(`catalogos/participantes${query}`);
}

export function createCliente(data) {
  return postJson('catalogos/clientes', data);
}

export function updateCliente(id, data) {
  return putJson(`catalogos/clientes/${id}`, data);
}

export function deleteCliente(id, hard = false) {
  const q = hard ? '?hard=1' : '';
  return deleteJson(`catalogos/clientes/${id}${q}`);
}

export function createCurso(data) {
  return postJson('catalogos/cursos', data);
}

export function updateCurso(id, data) {
  return putJson(`catalogos/cursos/${id}`, data);
}

export function deleteCurso(id, hard = false) {
  const q = hard ? '?hard=1' : '';
  return deleteJson(`catalogos/cursos/${id}${q}`);
}

export function createCoach(data) {
  return postJson('catalogos/coaches', data);
}

export function updateCoach(id, data) {
  return putJson(`catalogos/coaches/${id}`, data);
}

export function deleteCoach(id, hard = false) {
  const q = hard ? '?hard=1' : '';
  return deleteJson(`catalogos/coaches/${id}${q}`);
}

export function createModalidad(data) {
  return postJson('catalogos/modalidades', data);
}

export function updateModalidad(id, data) {
  return putJson(`catalogos/modalidades/${id}`, data);
}

export function deleteModalidad(id, hard = false) {
  const q = hard ? '?hard=1' : '';
  return deleteJson(`catalogos/modalidades/${id}${q}`);
}

export function createConcepto(data) {
  return postJson('catalogos/conceptos', data);
}

export function updateConcepto(id, data) {
  return putJson(`catalogos/conceptos/${id}`, data);
}

export function deleteConcepto(id, hard = false) {
  const q = hard ? '?hard=1' : '';
  return deleteJson(`catalogos/conceptos/${id}${q}`);
}

export async function getCotizaciones() {
  return fetchJson('cotizaciones', { headers: authHeaders() });
}

export async function getCotizacionById(id) {
  return fetchJson(`cotizaciones/${id}`, { headers: authHeaders() });
}

export async function deleteCotizacion(id) {
  return fetchJson(`cotizaciones/${id}`, { method: 'DELETE', headers: authHeaders() });
}

export async function getCotizacionesPendientes() {
  return fetchJson('cotizaciones/pendientes/list', { headers: authHeaders() });
}

export async function enviarCotizacionAprobacion(id, usuario) {
  return fetchJson(`cotizaciones/${id}/enviar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario }),
  });
}

export async function aprobarCotizacion(id, aprobado = true, aprobador = null, comentarios = '') {
  return fetchJson(`cotizaciones/${id}/aprobar`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ aprobado, aprobador, comentarios }),
  });
}

export async function generateFolio() {
  return fetchJson('cotizaciones/generate/folio');
}

export async function createCotizacion(data) {
  return postJson('cotizaciones', data);
}

export async function updateCotizacion(id, data) {
  return fetchJson(`cotizaciones/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
}

export async function getDashboard() {
  return fetchJson('dashboard', { headers: authHeaders() });
}

export async function getOrdenesCompra() {
  return fetchJson('ordenescompra', { headers: authHeaders() });
}

export async function deleteOrdenCompra(id) {
  return fetchJson(`ordenescompra/${id}`, { method: 'DELETE', headers: authHeaders() });
}
export async function getOrdenCompraById(id) {
  return fetchJson(`ordenescompra/${id}`, { headers: authHeaders() });
}
export async function updateOrdenCompra(id, data) {
  return fetchJson(`ordenescompra/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) });
}

export async function createOrdenCompra(data) {
  return postJson('ordenescompra', data);
}

export async function approveOrdenCompra(id, aprobador, nombre) {
  const paso = aprobador === "Administración" ? 1 : 2;
  return fetchJson(`ordenescompra/${id}/aprobar`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ paso, aprobador: nombre || aprobador }),
  });
}

export async function rejectOrdenCompra(id, aprobador, motivo) {
  return fetchJson(`ordenescompra/${id}/rechazar`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ aprobador, motivo }),
  });
}

export async function getFacturaOrden(id) {
  return fetchJson(`ordenescompra/${id}/factura`, { headers: authHeaders() });
}

export async function saveFacturaOrden(id, data) {
  return fetchJson(`ordenescompra/${id}/factura`, {
    method: 'POST', headers: authHeaders(), body: JSON.stringify(data),
  });
}

export async function uploadFacturaArchivo(id, archivoBase64, archivoNombre, slot = 1) {
  return fetchJson(`ordenescompra/${id}/factura/archivo?slot=${slot}`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ archivoBase64, archivoNombre }),
  });
}

export async function downloadFacturaArchivo(id, nombreOriginal, slot = 1) {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}/ordenescompra/${id}/factura/archivo?slot=${slot}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) throw new Error('No se pudo descargar el archivo');
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombreOriginal || 'factura';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function getSolicitudFondos(id) {
  return fetchJson(`ordenescompra/${id}/solicitud-fondos`, { headers: authHeaders() });
}

export async function createSolicitudFondos(id, data) {
  return fetchJson(`ordenescompra/${id}/solicitud-fondos`, {
    method: 'POST', headers: authHeaders(), body: JSON.stringify(data),
  });
}

export async function approveSolicitudFondos(ordenId, paso) {
  return fetchJson(`ordenescompra/${ordenId}/solicitud-fondos/aprobar`, {
    method: 'POST', headers: authHeaders(), body: JSON.stringify({ paso }),
  });
}

export async function getSolicitudesFondosPendientes() {
  return fetchJson('solicitudes-fondos/pendientes', { headers: authHeaders() });
}

export async function getEvaluacionProveedor(id, tipo) {
  const q = tipo ? `?tipo=${encodeURIComponent(tipo)}` : '';
  return fetchJson(`ordenescompra/${id}/evaluacion${q}`, { headers: authHeaders() });
}

export async function saveEvaluacionProveedor(id, data) {
  return fetchJson(`ordenescompra/${id}/evaluacion`, {
    method: 'POST', headers: authHeaders(), body: JSON.stringify(data),
  });
}

export async function downloadSolicitudFondosPdf(id, folio) {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}/ordenescompra/${id}/solicitud-fondos/pdf`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) throw new Error("No se pudo generar el PDF de la solicitud");
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `SF-${folio || id}.pdf`;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a); URL.revokeObjectURL(url);
}

export async function downloadOrdenCompraPdf(id) {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}/ordenescompra/${id}/pdf`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) throw new Error("No se pudo generar el PDF");
  return response.blob();
}

// ─── Recepción OC ────────────────────────────────────────────────────────────
export async function registrarRecepcionOC(id, lineas, recibidoPor) {
  return fetchJson(`ordenescompra/${id}/recepcion`, {
    method: 'POST', headers: authHeaders(),
    body: JSON.stringify({ lineas, recibidoPor }),
  });
}
export async function getOCsPendientesRecepcion() {
  return fetchJson('ordenescompra/pendientes-recepcion', { headers: authHeaders() });
}

// ─── Áreas de Consumo ─────────────────────────────────────────────────────────
export async function getAreasConsumo() {
  return fetchJson('areas-consumo', { headers: authHeaders() });
}
export async function createAreaConsumo(data) {
  return fetchJson('areas-consumo', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) });
}
export async function updateAreaConsumo(id, data) {
  return fetchJson(`areas-consumo/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) });
}
export async function deleteAreaConsumo(id) {
  return fetchJson(`areas-consumo/${id}`, { method: 'DELETE', headers: authHeaders() });
}

// ─── Consumos de Limpieza ─────────────────────────────────────────────────────
export async function getConsumos() {
  return fetchJson('consumos', { headers: authHeaders() });
}
export async function registrarConsumo(data) {
  return fetchJson('consumos', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) });
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function getMe(token) {
  const res = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

export async function login(correo, password) {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ correo, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al iniciar sesión');
  return data;
}

export async function cambiarPassword(token, passwordActual, passwordNuevo) {
  const res = await fetch(`${API_BASE_URL}/auth/cambiar-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ passwordActual, passwordNuevo }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al cambiar contraseña');
  return data;
}

export async function recuperarPassword(correo) {
  const res = await fetch(`${API_BASE_URL}/auth/recuperar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ correo }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al recuperar contraseña');
  return data;
}

export async function restablecerPassword(correo, codigo, passwordNuevo) {
  const res = await fetch(`${API_BASE_URL}/auth/restablecer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ correo, codigo, passwordNuevo }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al restablecer contraseña');
  return data;
}

// ─── Usuarios (admin) ─────────────────────────────────────────────────────────

export async function getUsuarios(token) {
  const res = await fetch(`${API_BASE_URL}/usuarios`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al listar usuarios');
  return data;
}

export async function createUsuario(token, data) {
  const res = await fetch(`${API_BASE_URL}/usuarios`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error || 'Error al crear usuario');
  return body;
}

export async function updateUsuario(token, id, data) {
  const res = await fetch(`${API_BASE_URL}/usuarios/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  if (res.status === 204) return null;
  const body = await res.json();
  if (!res.ok) throw new Error(body.error || 'Error al actualizar usuario');
  return body;
}

export async function resetearPasswordUsuario(token, id, password) {
  const res = await fetch(`${API_BASE_URL}/usuarios/${id}/resetear`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ password }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error || 'Error al resetear contraseña');
  return body;
}

// ── Órdenes de Mantenimiento ──────────────────────────────────────────────────
export function getOrdenesMantenimiento() { return fetchJson('ordenes-mantenimiento', { headers: authHeaders() }) }
export function getOrdenMantenimientoById(id) { return fetchJson(`ordenes-mantenimiento/${id}`, { headers: authHeaders() }) }
export function createOrdenMantenimiento(data) { return fetchJson('ordenes-mantenimiento', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function updateOrdenMantenimiento(id, data) { return fetchJson(`ordenes-mantenimiento/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }
export function editOrdenMantenimiento(id, data) { return fetchJson(`ordenes-mantenimiento/${id}`, { method: 'PATCH', headers: authHeaders(), body: JSON.stringify(data) }) }
export function deleteOrdenMantenimiento(id) { return fetchJson(`ordenes-mantenimiento/${id}`, { method: 'DELETE', headers: authHeaders() }) }

// ── Inventario ────────────────────────────────────────────────────────────────
export function getInventario() { return fetchJson('inventario', { headers: authHeaders() }) }
export function getInventarioDashboard() { return fetchJson('inventario/dashboard', { headers: authHeaders() }) }
export function createProducto(data) { return fetchJson('inventario', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function updateProducto(id, data) { return fetchJson(`inventario/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }
export function ajustarStock(id, data) { return fetchJson(`inventario/${id}/ajuste`, { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }

// ── Seguridad — Catálogos ─────────────────────────────────────────────────────
export function getVehiculos() { return fetchJson('seguridad/vehiculos', { headers: authHeaders() }) }
export function createVehiculo(data) { return fetchJson('seguridad/vehiculos', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function updateVehiculo(id, data) { return fetchJson(`seguridad/vehiculos/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }

export function getExtintores() { return fetchJson('seguridad/extintores', { headers: authHeaders() }) }
export function createExtintor(data) { return fetchJson('seguridad/extintores', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function updateExtintor(id, data) { return fetchJson(`seguridad/extintores/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }
export function getRevisionesExtintor(id) { return fetchJson(`seguridad/extintores/${id}/revisiones`, { headers: authHeaders() }) }
export function createRevisionExtintor(data) { return fetchJson('seguridad/revisiones-extintores', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }

export function getPuntosRevision() { return fetchJson('seguridad/puntos-revision', { headers: authHeaders() }) }
export function createPuntoRevision(data) { return fetchJson('seguridad/puntos-revision', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function updatePuntoRevision(id, data) { return fetchJson(`seguridad/puntos-revision/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }
export function createAreaRevision(puntoId, data) { return fetchJson(`seguridad/puntos-revision/${puntoId}/areas`, { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function updateAreaRevision(id, data) { return fetchJson(`seguridad/areas/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }

// ── Seguridad — Rondines ──────────────────────────────────────────────────────
export function getRondines() { return fetchJson('seguridad/rondines', { headers: authHeaders() }) }
export function getRondinById(id) { return fetchJson(`seguridad/rondines/${id}`, { headers: authHeaders() }) }
export function createRondin() { return fetchJson('seguridad/rondines', { method: 'POST', headers: authHeaders(), body: JSON.stringify({}) }) }
export function marcarRegistroRondin(rondinId, registroId, data) {
  return fetchJson(`seguridad/rondines/${rondinId}/registro/${registroId}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) })
}
export function finalizarRondin(id, data) { return fetchJson(`seguridad/rondines/${id}/finalizar`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }

// ── Seguridad — Visitas ───────────────────────────────────────────────────────
export function getVisitas(fecha) {
  const q = fecha ? `?fecha=${fecha}` : ''
  return fetchJson(`seguridad/visitas${q}`, { headers: authHeaders() })
}
export function createVisita(data) { return fetchJson('seguridad/visitas', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function updateVisita(id, data) { return fetchJson(`seguridad/visitas/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }
export function registrarSalidaVisita(id, data) { return fetchJson(`seguridad/visitas/${id}/salida`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data || {}) }) }

// ── Seguridad — Órdenes de Vehículo ──────────────────────────────────────────
export function getOrdenesVehiculo(params = {}) {
  const q = new URLSearchParams(Object.fromEntries(Object.entries(params).filter(([, v]) => v))).toString()
  return fetchJson(`seguridad/ordenes-vehiculo${q ? '?' + q : ''}`, { headers: authHeaders() })
}
export function createOrdenVehiculo(data) { return fetchJson('seguridad/ordenes-vehiculo', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function autorizarOrdenVehiculo(id) { return fetchJson(`seguridad/ordenes-vehiculo/${id}/autorizar`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify({}) }) }
export function rechazarOrdenVehiculo(id, data) { return fetchJson(`seguridad/ordenes-vehiculo/${id}/rechazar`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }
export function registrarSalidaVehiculo(id, data) { return fetchJson(`seguridad/ordenes-vehiculo/${id}/salida`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }
export function registrarLlegadaVehiculo(id, data) { return fetchJson(`seguridad/ordenes-vehiculo/${id}/llegada`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }
async function uploadToCloudinary(base64, folder) {
  const fd = new FormData()
  fd.append('file', base64)
  fd.append('upload_preset', 'douxyql6')
  fd.append('folder', folder)
  const r = await fetch('https://api.cloudinary.com/v1_1/kcj1hrdy/image/upload', { method: 'POST', body: fd })
  const data = await r.json()
  if (data.error) throw new Error(data.error.message)
  return { url: data.secure_url }
}

export function uploadFotoVehiculo(base64) { return uploadToCloudinary(base64, 'vehiculos') }

export function getSemirremolques() { return fetchJson('seguridad/semirremolques', { headers: authHeaders() }) }
export function createSemirremolque(data) { return fetchJson('seguridad/semirremolques', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function updateSemirremolque(id, data) { return fetchJson(`seguridad/semirremolques/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }
export function deleteSemirremolque(id) { return fetchJson(`seguridad/semirremolques/${id}`, { method: 'DELETE', headers: authHeaders() }) }

export function deleteVehiculo(id) { return fetchJson(`seguridad/vehiculos/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export function deleteExtintor(id) { return fetchJson(`seguridad/extintores/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export function deleteVisita(id) { return fetchJson(`seguridad/visitas/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export function deleteRondin(id) { return fetchJson(`seguridad/rondines/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export function deleteOrdenVehiculo(id) { return fetchJson(`seguridad/ordenes-vehiculo/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export function updateKmOrdenVehiculo(id, data) { return fetchJson(`seguridad/ordenes-vehiculo/${id}/km`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }

export function getDashboardSeguridad() { return fetchJson('seguridad/dashboard', { headers: authHeaders() }) }

export function uploadFotoRondin(base64) { return uploadToCloudinary(base64, 'rondines') }

// ─── Reportes ─────────────────────────────────────────────────────────────────
function buildReporteUrl(tipo, { desde, hasta } = {}) {
  const q = new URLSearchParams()
  if (desde) q.set('desde', desde)
  if (hasta) q.set('hasta', hasta)
  const qs = q.toString()
  return `reportes/${tipo}${qs ? '?' + qs : ''}`
}
export function getReporteOC(filtros)     { return fetchJson(buildReporteUrl('ordenes-compra', filtros),     { headers: authHeaders() }) }
export function getReporteSF(filtros)     { return fetchJson(buildReporteUrl('solicitudes-fondos', filtros), { headers: authHeaders() }) }
export function getReporteEval(filtros)   { return fetchJson(buildReporteUrl('evaluaciones', filtros),       { headers: authHeaders() }) }

// ─── Registro de Proveedores ──────────────────────────────────────────────────
export function getSolicitudesProveedor()          { return fetchJson('solicitudes-proveedor', { headers: authHeaders() }) }
export function getSolicitudProveedorById(id)      { return fetchJson(`solicitudes-proveedor/${id}`, { headers: authHeaders() }) }
export function createSolicitudProveedor(data)     { return fetchJson('solicitudes-proveedor', { method:'POST', headers:authHeaders(), body:JSON.stringify(data) }) }
export function updateSolicitudProveedor(id, data) { return fetchJson(`solicitudes-proveedor/${id}`, { method:'PUT', headers:authHeaders(), body:JSON.stringify(data) }) }
export function enviarSolicitudProveedor(id)       { return fetchJson(`solicitudes-proveedor/${id}/enviar`, { method:'POST', headers:authHeaders() }) }
export function aprobarSolicitudProveedor(id)      { return fetchJson(`solicitudes-proveedor/${id}/aprobar`, { method:'POST', headers:authHeaders() }) }
export function rechazarSolicitudProveedor(id, motivo) { return fetchJson(`solicitudes-proveedor/${id}/rechazar`, { method:'POST', headers:authHeaders(), body:JSON.stringify({ motivo }) }) }
export function subirDocumentoProveedor(id, tipoDocumento, archivoBase64, archivoNombre) {
  return fetchJson(`solicitudes-proveedor/${id}/documentos`, { method:'POST', headers:authHeaders(), body:JSON.stringify({ tipoDocumento, archivoBase64, archivoNombre }) })
}
export async function descargarDocumentoProveedor(solicitudId, docId, nombre) {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}/solicitudes-proveedor/${solicitudId}/documentos/${docId}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) throw new Error('No se pudo descargar');
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = nombre || 'documento';
  document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
}
export function eliminarDocumentoProveedor(solicitudId, docId) {
  return fetchJson(`solicitudes-proveedor/${solicitudId}/documentos/${docId}`, { method:'DELETE', headers:authHeaders() })
}
export function eliminarSolicitudProveedor(id) {
  return fetchJson(`solicitudes-proveedor/${id}`, { method:'DELETE', headers:authHeaders() })
}

// ─── Asistencia por generación ──────────────────────────────────────────────
export function getGeneraciones() {
  return fetchJson('generaciones', { headers: authHeaders() })
}
export function getAsistencia(generacionId, fecha) {
  return fetchJson(`asistencia?generacionId=${generacionId}&fecha=${fecha}`, { headers: authHeaders() })
}
export function getMovimientosAlumno(matricula, fecha) {
  return fetchJson(`acceso-alumnos/alumno?matricula=${encodeURIComponent(matricula)}&fecha=${fecha}`, { headers: authHeaders() })
}
export function getAsistenciaGrid(generacionId) {
  return fetchJson(`asistencia-grid?generacionId=${generacionId}`, { headers: authHeaders() })
}
export function guardarAsistencia(data) {
  return fetchJson('asistencia-grid/guardar', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) })
}
export function getCriterios() {
  return fetchJson('criterios-asistencia', { headers: authHeaders() })
}
export function updateCriterios(criterios) {
  return fetchJson('criterios-asistencia', { method: 'PUT', headers: authHeaders(), body: JSON.stringify(criterios) })
}

// ─── Permisos de Rol ─────────────────────────────────────────────────────────
export function getPermisos() {
  return fetchJson('admin/permisos', { headers: authHeaders() })
}
export function updatePermisosRol(rol, vistas) {
  return fetchJson(`admin/permisos/${encodeURIComponent(rol)}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify({ vistas }) })
}

// ─── Acceso Alumnos (QR) ────────────────────────────────────────────────────
export function eliminarAcceso(id) {
  return fetchJson(`acceso-alumnos/${id}`, { method: 'DELETE', headers: authHeaders() })
}
export function getAccesoAlumnos(fecha) {
  const q = fecha ? `?fecha=${fecha}` : ''
  return fetchJson(`acceso-alumnos${q}`, { headers: authHeaders() })
}
export function registrarAcceso(matricula, tipoAcceso) {
  return fetchJson('acceso-alumnos', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ matricula, tipoAcceso }) })
}

// ─── DVIR ────────────────────────────────────────────────────────────────────
export function getDVIRVehiculos() {
  return fetchJson('dvir/vehiculos', { headers: authHeaders() })
}
export function getDVIRLista(params = {}) {
  const q = new URLSearchParams(params).toString()
  return fetchJson(`dvir${q ? '?' + q : ''}`, { headers: authHeaders() })
}
export function getDVIRDetalle(id) {
  return fetchJson(`dvir/${id}`, { headers: authHeaders() })
}
export function eliminarDVIR(id) {
  return fetchJson(`dvir/${id}`, { method: 'DELETE', headers: authHeaders() })
}
export function resolverDefecto(puntoId, resuelto) {
  return fetchJson(`dvir/puntos/${puntoId}`, {
    method: 'PATCH',
    headers: { ...authHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ resuelto }),
  })
}

// ── Control Diésel ─────────────────────────────────────────────────────────────
export function getDieselCargas(params = {}) {
  const q = new URLSearchParams(params).toString()
  return fetchJson(`diesel/cargas${q ? '?' + q : ''}`, { headers: authHeaders() })
}
export function eliminarCargaDiesel(id) {
  return fetchJson(`diesel/cargas/${id}`, { method: 'DELETE', headers: authHeaders() })
}
export function editarCargaDiesel(id, body) {
  return fetchJson(`diesel/cargas/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(body) })
}
export function crearCargaDiesel(body) {
  return fetchJson('diesel/cargas', { method: 'POST', headers: authHeaders(), body: JSON.stringify(body) })
}
export function getDieselPrecio() {
  return fetchJson('diesel/precio', { headers: authHeaders() })
}
export function setDieselPrecio(precios) {
  return fetchJson('diesel/precio', { method: 'PUT', headers: authHeaders(), body: JSON.stringify(precios) })
}

// ─── Academia ────────────────────────────────────────────────────────────────
export function getAcademiaDashboard() { return fetchJson('academia/dashboard', { headers: authHeaders() }) }
export function getAcademiaCursos() { return fetchJson('academia/cursos', { headers: authHeaders() }) }
export function getAcademiaCursoDetalle(id) { return fetchJson(`academia/cursos/${id}`, { headers: authHeaders() }) }
export function createAcademiaCurso(data) { return fetchJson('academia/cursos', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function updateAcademiaCurso(id, data) { return fetchJson(`academia/cursos/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }
export function toggleHabilitadoCurso(id, habilitado) { return fetchJson(`academia/cursos/${id}/habilitado`, { method: 'PATCH', headers: authHeaders(), body: JSON.stringify({ Habilitado: habilitado }) }) }
export function deleteAcademiaCurso(id) { return fetchJson(`academia/cursos/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export function getAcademiaSesiones(cursoId) { return fetchJson(`academia/cursos/${cursoId}/sesiones`, { headers: authHeaders() }) }
export function createAcademiaSesion(cursoId, data) { return fetchJson(`academia/cursos/${cursoId}/sesiones`, { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function updateAcademiaSesion(id, data) { return fetchJson(`academia/sesiones/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }
export function deleteAcademiaSesion(id) { return fetchJson(`academia/sesiones/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export function getAcademiaInscritos(cursoId) { return fetchJson(`academia/cursos/${cursoId}/inscritos`, { headers: authHeaders() }) }
export function verificarInscripciones(data) { return fetchJson('academia/inscripciones/verificar', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function inscribirParticipantes(data) { return fetchJson('academia/inscripciones', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function darDeBajaInscripcion(id) { return fetchJson(`academia/inscripciones/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export function getAcademiaAsistencias(cursoId) { return fetchJson(`academia/cursos/${cursoId}/asistencias`, { headers: authHeaders() }) }
export function registrarAsistenciaManual(data) { return fetchJson('academia/asistencia-manual', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function getAcademiaHistorico() { return fetchJson('academia/historico', { headers: authHeaders() }) }
export function eliminarRegistroHistorico(id) { return fetchJson(`academia/inscripciones/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export function getAcademiaCalendario() { return fetchJson('academia/calendario', { headers: authHeaders() }) }
export function buscarEmpleadosAcademia(q) { return fetchJson(`academia/buscar-empleados?q=${encodeURIComponent(q)}`, { headers: authHeaders() }) }
export function getAcademiaUbits() { return fetchJson('academia/ubits', { headers: authHeaders() }) }

export function getSolicitudesCatalogo() { return fetchJson('academia/solicitudes-catalogo', { headers: authHeaders() }) }
export function createSolicitudCatalogo(data) { return fetchJson('academia/solicitudes-catalogo', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function aprobarSolicitudCatalogo(id, data) { return fetchJson(`academia/solicitudes-catalogo/${id}/aprobar`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data || {}) }) }
export function rechazarSolicitudCatalogo(id, data) { return fetchJson(`academia/solicitudes-catalogo/${id}/rechazar`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data || {}) }) }
export function eliminarSolicitudCatalogo(id) { return fetchJson(`academia/solicitudes-catalogo/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export function convocarCursoAcademia(cursoId) { return fetchJson(`academia/cursos/${cursoId}/convocar`, { method: 'POST', headers: authHeaders() }) }

export function getCatalogoAcademia() { return fetchJson('academia/catalogo', { headers: authHeaders() }) }
export function createCatalogoRama(data) { return fetchJson('academia/catalogo/ramas', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function updateCatalogoRama(id, data) { return fetchJson(`academia/catalogo/ramas/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }
export function deleteCatalogoRama(id) { return fetchJson(`academia/catalogo/ramas/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export function createCatalogoCurso(data) { return fetchJson('academia/catalogo/cursos', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function updateCatalogoCurso(id, data) { return fetchJson(`academia/catalogo/cursos/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }
export function deleteCatalogoCurso(id) { return fetchJson(`academia/catalogo/cursos/${id}`, { method: 'DELETE', headers: authHeaders() }) }

export function getFormularios() { return fetchJson('formularios', { headers: authHeaders() }) }
export function getFormulario(id) { return fetchJson(`formularios/${id}`, { headers: authHeaders() }) }
export function createFormulario(body) { return fetchJson('formularios', { method: 'POST', headers: authHeaders(), body: JSON.stringify(body) }) }
export function updateFormulario(id, body) { return fetchJson(`formularios/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(body) }) }
export function toggleFormularioActivo(id, activo) { return fetchJson(`formularios/${id}/activo`, { method: 'PATCH', headers: authHeaders(), body: JSON.stringify({ activo }) }) }
export function toggleFormularioVisibleApp(id, visibleEnApp) { return fetchJson(`formularios/${id}/visible-app`, { method: 'PATCH', headers: authHeaders(), body: JSON.stringify({ visibleEnApp }) }) }
export function deleteFormulario(id) { return fetchJson(`formularios/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export function getFormularioRespuestas(id) { return fetchJson(`formularios/${id}/respuestas`, { headers: authHeaders() }) }
export function deleteRespuesta(rid) { return fetchJson(`formularios/respuestas/${rid}`, { method: 'DELETE', headers: authHeaders() }) }

// ── 5S ──
export function getCincoSProyectos(todos) { return fetchJson(`cincos/proyectos${todos ? '?todos=1' : ''}`, { headers: authHeaders() }) }
export function getCincoSProyecto(id) { return fetchJson(`cincos/proyectos/${id}`, { headers: authHeaders() }) }
export function createCincoSProyecto(data) { return fetchJson('cincos/proyectos', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function updateCincoSProyecto(id, data) { return fetchJson(`cincos/proyectos/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }
export function toggleCincoSProyecto(id) { return fetchJson(`cincos/proyectos/${id}/toggle`, { method: 'PATCH', headers: authHeaders() }) }
export function deleteCincoSProyecto(id) { return fetchJson(`cincos/proyectos/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export function getCincoSAreas(proyectoId) { return fetchJson(`cincos/proyectos/${proyectoId}/areas`, { headers: authHeaders() }) }
export function getCincoSUsuarios() { return fetchJson('cincos/usuarios', { headers: authHeaders() }) }
export function getCincoSElementos(params) { const qs = new URLSearchParams(params).toString(); return fetchJson(`cincos/elementos?${qs}`, { headers: authHeaders() }) }
export function createCincoSElemento(data) { return fetchJson('cincos/elementos', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function updateCincoSElemento(id, data) { return fetchJson(`cincos/elementos/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }
export function deleteCincoSElemento(id) { return fetchJson(`cincos/elementos/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export function getCincoSAcciones(params) { const qs = new URLSearchParams(params).toString(); return fetchJson(`cincos/acciones?${qs}`, { headers: authHeaders() }) }
export function updateCincoSAccion(id, data) { return fetchJson(`cincos/acciones/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }
export function getCincoSDashboard(proyectoId) { return fetchJson(`cincos/dashboard/${proyectoId}`, { headers: authHeaders() }) }
export function getCincoSRanking(proyectoId) { return fetchJson(`cincos/ranking/${proyectoId}`, { headers: authHeaders() }) }
export function getCincoSNotificaciones() { return fetchJson('cincos/notificaciones', { headers: authHeaders() }) }
export function marcarNotificacionLeida(id) { return fetchJson(`cincos/notificaciones/${id}/leer`, { method: 'PUT', headers: authHeaders() }) }
export function marcarTodasNotificacionesLeidas() { return fetchJson('cincos/notificaciones/leer-todas', { method: 'PUT', headers: authHeaders() }) }
export function uploadFoto5S(base64) { return fetchJson('upload/foto-5s', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ base64 }) }) }

// ── Portales ──────────────────────────────────────────────────────────────────
export function getPortales() { return fetchJson('portales', { headers: authHeaders() }) }
export function createPortal(data) { return fetchJson('portales', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function updatePortal(id, data) { return fetchJson(`portales/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }
export function deletePortal(id) { return fetchJson(`portales/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export async function getPerfilesOpt() {
  const r = await fetch(`${API_BASE_URL}/public/perfiles-opt`)
  if (!r.ok) return []
  const d = await r.json()
  return Array.isArray(d) ? d : []
}

// ─── Dormitorios ───────────────────────────────────────────────────────────
export function getDormitorios() { return fetchJson('dormitorios', { headers: authHeaders() }) }
export function createDormitorio(data) { return fetchJson('dormitorios', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function updateDormitorio(id, data) { return fetchJson(`dormitorios/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }) }
export function deleteDormitorio(id) { return fetchJson(`dormitorios/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export function seedDormitorios() { return fetchJson('dormitorios/seed', { method: 'POST', headers: authHeaders() }) }
export function checkinDormitorio(id, data) { return fetchJson(`dormitorios/${id}/checkin`, { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }) }
export function checkoutDormitorio(ocupanteId, body = {}) { return fetchJson(`dormitorios/checkout/${ocupanteId}`, { method: 'POST', headers: { ...authHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) }
export function getHistorialDormitorio(id) { return fetchJson(`dormitorios/${id}/historial`, { headers: authHeaders() }) }
export function buscarAlumnosDormitorio(q, generacion) { const params = new URLSearchParams(); if (q) params.set('q', q); if (generacion) params.set('generacion', generacion); return fetchJson(`dormitorios/buscar-alumnos?${params}`, { headers: authHeaders() }) }
export function getGeneracionesDormitorio() { return fetchJson('dormitorios/generaciones', { headers: authHeaders() }) }
export function buscarOperadoresDormitorio(q, empresa) { const params = new URLSearchParams(); if (q) params.set('q', q); if (empresa) params.set('empresa', empresa); return fetchJson(`dormitorios/buscar-operadores?${params}`, { headers: authHeaders() }) }
export function getHistorialGlobalDormitorios(filtros = {}) { const params = new URLSearchParams(); Object.entries(filtros).forEach(([k, v]) => { if (v) params.set(k, v) }); return fetchJson(`dormitorios/historial-global?${params}`, { headers: authHeaders() }) }
export function getEmpresasOperadores() { return fetchJson('dormitorios/empresas-operadores', { headers: authHeaders() }) }
export function getDetalleAlumno(matricula) { return fetchJson(`dormitorios/detalle-alumno?matricula=${encodeURIComponent(matricula)}`, { headers: authHeaders() }) }
export function getDetalleOperador(matricula) { return fetchJson(`dormitorios/detalle-operador?matricula=${encodeURIComponent(matricula)}`, { headers: authHeaders() }) }
export function getEstadisticasDormitorios(dias = 30) { return fetchJson(`dormitorios/estadisticas?dias=${dias}`, { headers: authHeaders() }) }
export function getPlanosDormitorios() { return fetchJson('dormitorios/planos', { headers: authHeaders() }) }
export function savePlanoDormitorio(planta, imagen) { return fetchJson(`dormitorios/planos/${encodeURIComponent(planta)}`, { method: 'PUT', headers: { ...authHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ imagen }) }) }
export function deletePlanoDormitorio(planta) { return fetchJson(`dormitorios/planos/${encodeURIComponent(planta)}`, { method: 'DELETE', headers: authHeaders() }) }
export function savePosicionesDormitorios(posiciones) { return fetchJson('dormitorios/posiciones', { method: 'PUT', headers: { ...authHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ posiciones }) }) }
export function getPlanesEstancia() { return fetchJson('dormitorios/planes-estancia', { headers: authHeaders() }) }
export function createPlanEstancia(data) { return fetchJson('dormitorios/planes-estancia', { method: 'POST', headers: { ...authHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(data) }) }
export function updatePlanEstancia(id, data) { return fetchJson(`dormitorios/planes-estancia/${id}`, { method: 'PUT', headers: { ...authHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(data) }) }
export function deletePlanEstancia(id) { return fetchJson(`dormitorios/planes-estancia/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export function getCronogramaDormitorios(fecha) { const params = fecha ? `?fecha=${fecha}` : ''; return fetchJson(`dormitorios/cronograma${params}`, { headers: authHeaders() }) }
export function getKitRopaCama(ocupanteId) { return fetchJson(`dormitorios/kit/${ocupanteId}`, { headers: authHeaders() }) }
export function getDetalleOcupante(ocupanteId) { return fetchJson(`dormitorios/ocupante/${ocupanteId}/detalle`, { headers: authHeaders() }) }
export function updateKitRopaCama(ocupanteId, items, firmaCheckin) { return fetchJson(`dormitorios/kit/${ocupanteId}`, { method: 'PUT', headers: { ...authHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ items, firmaCheckin }) }) }

// Limpieza dormitorios
export function getLimpiezaUsuariosDisponibles() { return fetchJson('dormitorios/limpieza/usuarios-disponibles', { headers: authHeaders() }) }
export function getLimpiezaPersonal() { return fetchJson('dormitorios/limpieza/personal', { headers: authHeaders() }) }
export function createLimpiezaPersonal(data) { return fetchJson('dormitorios/limpieza/personal', { method: 'POST', headers: { ...authHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(data) }) }
export function updateLimpiezaPersonal(id, data) { return fetchJson(`dormitorios/limpieza/personal/${id}`, { method: 'PUT', headers: { ...authHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(data) }) }
export function deleteLimpiezaPersonal(id) { return fetchJson(`dormitorios/limpieza/personal/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export function getLimpiezaConfig() { return fetchJson('dormitorios/limpieza/config', { headers: authHeaders() }) }
export function updateLimpiezaConfig(data) { return fetchJson('dormitorios/limpieza/config', { method: 'PUT', headers: { ...authHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(data) }) }
export function getLimpiezaTareas(fecha) { const p = fecha ? `?fecha=${fecha}` : ''; return fetchJson(`dormitorios/limpieza/tareas${p}`, { headers: authHeaders() }) }
export function generarLimpiezaTareas(fecha) { return fetchJson('dormitorios/limpieza/generar', { method: 'POST', headers: { ...authHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ fecha }) }) }
export function updateLimpiezaTarea(id, data) { return fetchJson(`dormitorios/limpieza/tareas/${id}`, { method: 'PUT', headers: { ...authHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(data) }) }
export function deleteLimpiezaTarea(id) { return fetchJson(`dormitorios/limpieza/tareas/${id}`, { method: 'DELETE', headers: authHeaders() }) }
export function getLimpiezaResumen(fecha) { const p = fecha ? `?fecha=${fecha}` : ''; return fetchJson(`dormitorios/limpieza/resumen${p}`, { headers: authHeaders() }) }
export function getLimpiezaHistorial(filtros = {}) { const p = new URLSearchParams(); Object.entries(filtros).forEach(([k, v]) => { if (v) p.set(k, v) }); return fetchJson(`dormitorios/limpieza/historial?${p}`, { headers: authHeaders() }) }
