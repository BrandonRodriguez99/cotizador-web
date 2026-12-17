export default function Inicio({ usuario }) {
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Buenos días' : hour < 18 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingBottom: '32px' }}>

      {/* Banner de bienvenida */}
      <div style={{
        background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 60%, #3b82f6 100%)',
        borderRadius: '20px', padding: '32px 36px', color: 'white',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: '16px',
      }}>
        <div>
          <p style={{ margin: 0, opacity: 0.75, fontSize: '14px' }}>{greeting},</p>
          <h2 style={{ margin: '4px 0 12px', fontSize: '28px', fontWeight: 800, color: 'white' }}>
            {usuario?.nombre || 'Usuario'}
          </h2>
          <span style={{
            display: 'inline-block',
            background: 'rgba(255,255,255,0.18)',
            border: '1px solid rgba(255,255,255,0.3)',
            borderRadius: '20px', padding: '4px 16px',
            fontSize: '12px', fontWeight: 600,
          }}>
            {usuario?.rol === 'empleado' ? 'Colaborador' : usuario?.rol || 'Usuario'}
          </span>
        </div>
        <div style={{ textAlign: 'right', opacity: 0.8 }}>
          <p style={{ margin: 0, fontSize: '13px' }}>
            {new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
          <p style={{ margin: '6px 0 0', fontSize: '12px', opacity: 0.7 }}>
            Sistema de Cotización de Servicios — UDAT
          </p>
        </div>
      </div>


    </div>
  )
}
