import { dinero } from '../services/pedidos';
import { t, estatus } from '../i18n';

export default function PedidoConfirmado({ pedido, pagado, onVolver }) {
  return (
    <main className="confirmado neu-card">
      <img src={`${import.meta.env.BASE_URL}logo.png`} alt="Mascotitas" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
      <h2>{t('¡Gracias por tu compra!')}</h2>
      <p style={{ fontSize: '1.2rem' }}>
        {t('Tu pedido')} <strong>#{pedido.id}</strong> {t('fue registrado correctamente.')}
      </p>

      <div className="neu-inset">
        <p style={{ margin: 0 }}>{pagado ? t('Total cobrado') : t('Total a pagar')}: <strong>{dinero(pedido.total)}</strong></p>
        {pedido.costoEnvio > 0 && <p style={{ margin: 0 }}>{t('res_envio')}: <strong>{dinero(pedido.costoEnvio)}</strong></p>}
        {pedido.descuentoEnvio > 0 && <p style={{ margin: 0 }}>{t('res_descuento')}: <strong>-{dinero(pedido.descuentoEnvio)}</strong></p>}
        <p style={{ margin: 0 }}>{t('Estado')}: <strong>{estatus(pedido.status)}</strong></p>
      </div>

      <button onClick={onVolver} className="neu-btn neu-btn-primary">{t('Volver a la tienda')}</button>
    </main>
  );
}

export { PedidoConfirmado };