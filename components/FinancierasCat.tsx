import { FINANCIERAS, catVigente, dominio, fechaRevision } from '@/lib/financieras';

/**
 * Tabla «Financieras aliadas»: el CAT y las condiciones que publica cada una en
 * su sitio (lib/financieras.ts). La fuente se cita por dominio, sin enlace: no
 * mandamos al cliente a otro sitio a mitad de su compra.
 */
export function FinancierasCat({ now }: { now: Date }) {
  return (
    <div className="lenders">
      <p className="lenders__hint small muted" aria-hidden="true">
        Desliza la tabla para ver plazo, enganche y requisitos →
      </p>
      <div className="price-table-wrap">
        <table className="price-table lenders-table">
          <caption className="sr-only">CAT y condiciones que publica cada financiera aliada</caption>
          <thead>
            <tr>
              <th scope="col">Financiera</th>
              <th scope="col">CAT que publica</th>
              <th scope="col">Plazo</th>
              <th scope="col">Enganche</th>
              <th scope="col">Requisitos que publica</th>
              <th scope="col">Fuente</th>
            </tr>
          </thead>
          <tbody>
            {FINANCIERAS.map((f) => {
              const cat = catVigente(f, now);
              return (
                <tr key={f.id}>
                  <th scope="row">
                    {f.nombre}
                    <span className="lenders-table__sub">{f.producto}</span>
                  </th>
                  <td>
                    {cat ? (
                      <>
                        <strong>{cat.texto}</strong>
                        <span className="lenders-table__sub">{cat.detalle}</span>
                      </>
                    ) : f.cat ? (
                      <span className="muted">Consulta el vigente en {dominio(f.fuente)}</span>
                    ) : (
                      <span className="muted">No lo publica en su sitio</span>
                    )}
                  </td>
                  <td>{f.plazo ?? <span className="muted">No lo publica</span>}</td>
                  <td>{f.enganche ?? <span className="muted">No lo publica</span>}</td>
                  <td>
                    {f.requisitos ?? <span className="muted">No los publica</span>}
                    {f.nota ? <span className="lenders-table__sub">{f.nota}</span> : null}
                  </td>
                  <td className="lenders-table__source">{dominio(f.fuente)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="small muted lenders__note">
        Datos que publica cada financiera en su sitio, revisados el {fechaRevision()}. Para fines
        informativos y de comparación: tu CAT, tasa, plazo y enganche dependen de tu perfil y de la
        financiera que te apruebe. Antes de firmar, pide el CAT de tu crédito y revísalo en tu contrato.
      </p>
    </div>
  );
}
