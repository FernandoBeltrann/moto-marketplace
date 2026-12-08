import { MAX_STORES_SHOWN, type StockSummary } from "@/lib/finva/inventory";

/**
 * Existencias de la moto en las sucursales del comercio (FIN-181): una línea
 * bajo el precio y, al abrirla, cada sucursal con sus colores y, si la hay, la
 * promoción con tarjeta. Componente de servidor: llega en el HTML de la ficha,
 * sin esperar al package.
 */
export function StockAvailability({ stock }: { stock: StockSummary }) {
  const shown = stock.stores.slice(0, MAX_STORES_SHOWN);
  const rest = stock.stores.length - shown.length;
  const where =
    stock.stores.length === 1
      ? `Disponible en ${stock.stores[0].nombre}`
      : `Disponible en ${stock.stores.length} sucursales`;

  return (
    <details className="stock-box">
      <summary className="stock-box__summary">
        <span className="stock-box__dot" aria-hidden />
        <span className="stock-box__where">{where}</span>
        {stock.colors.length > 0 ? (
          <span className="stock-box__colors">{stock.colors.join(" · ")}</span>
        ) : null}
      </summary>
      <ul className="stock-box__list">
        {shown.map((s) => (
          <li key={s.id}>
            <span className="stock-box__store">{s.nombre}</span>
            <span className="stock-box__colors">
              {s.colors.join(" · ")}
              {s.acceptsCard ? " · acepta tarjeta" : ""}
            </span>
          </li>
        ))}
        {rest > 0 ? (
          <li className="stock-box__more">
            y {rest} {rest === 1 ? "sucursal más" : "sucursales más"}
          </li>
        ) : null}
      </ul>
      {stock.cardPromo ? (
        <p className="stock-box__promo">
          Promoción con tarjeta de crédito
          {stock.cardPromo === "varies"
            ? ""
            : `: ${stock.cardPromo.installments} mensualidades${
                stock.cardPromo.downPaymentPct > 0
                  ? ` dando ${stock.cardPromo.downPaymentPct} % de enganche`
                  : " sin enganche"
              }`}
          . Si cumples las condiciones te devuelven la comisión que cobra el banco por diferir; las ves
          al pagar con tarjeta.
        </p>
      ) : null}
      <p className="stock-box__note">
        Existencias que reporta el distribuidor. Se confirman al momento de comprar.
      </p>
    </details>
  );
}
