import { Button, Container, Table } from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import EstadoCarga from "../components/EstadoCarga";
import { useApi } from "../hooks/useApi";
import { obtenerPedidoPorNumero } from "../services/boletaService";
import { formatearMonto } from "../utils/precio";

function MiBoleta() {
  const { numero } = useParams();
  const { datos: pedido, cargando, error } = useApi(
    () => obtenerPedidoPorNumero(numero),
    [numero]
  );

  return (
    <Container as="main" className="py-4">
      <h1 className="h3 mb-3">{pedido ? `Boleta ${pedido.numero}` : "Detalle de compra"}</h1>

      <EstadoCarga cargando={cargando} error={error}>
        {!pedido ? (
          <>
            <p className="text-danger fw-bold">El pedido solicitado no existe.</p>
            <Link to="/mis-compras">Volver a mis compras</Link>
          </>
        ) : (
          <>
            <dl className="row">
              <dt className="col-sm-3">Cliente</dt>
              <dd className="col-sm-9">
                {pedido.cliente} ({pedido.clienteCorreo})
              </dd>
              <dt className="col-sm-3">Fecha</dt>
              <dd className="col-sm-9">{pedido.fecha}</dd>
              <dt className="col-sm-3">Entrega</dt>
              <dd className="col-sm-9">{pedido.tipoEntrega}</dd>
              <dt className="col-sm-3">Estado</dt>
              <dd className="col-sm-9">{pedido.estado}</dd>
            </dl>

            <Table responsive hover className="align-middle">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Producto</th>
                  <th>Precio</th>
                  <th>Cantidad</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {pedido.items.map((item) => (
                  <tr key={item.codigo}>
                    <td>{item.codigo}</td>
                    <td>{item.nombre}</td>
                    <td>{formatearMonto(item.precio)}</td>
                    <td>{item.cantidad}</td>
                    <td>{formatearMonto(item.precio * item.cantidad)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th colSpan={4} className="text-end">
                    Total pagado:
                  </th>
                  <td>
                    <strong>{formatearMonto(pedido.total)}</strong>
                  </td>
                </tr>
              </tfoot>
            </Table>

            <div className="d-flex gap-2">
              <Button variant="outline-secondary" onClick={() => window.print()}>
                Imprimir boleta
              </Button>
              <Button as={Link} to="/mis-compras" variant="outline-primary">
                Volver a mis compras
              </Button>
            </div>
          </>
        )}
      </EstadoCarga>
    </Container>
  );
}

export default MiBoleta;