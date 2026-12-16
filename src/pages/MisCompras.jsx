import { Badge, Button, Container, Table } from "react-bootstrap";
import { Link } from "react-router-dom";
import EstadoCarga from "../components/EstadoCarga";
import { useApi } from "../hooks/useApi";
import { listarMisPedidos } from "../services/boletaService";
import { formatearMonto } from "../utils/precio";

function colorEstado(estado) {
  if (estado === "Entregado") return "success";
  if (estado === "Listo") return "info";
  if (estado === "En preparación") return "primary";
  return "warning";
}

function MisCompras() {
  const { datos, cargando, error } = useApi(listarMisPedidos, []);
  const pedidos = datos ?? [];

  return (
    <Container as="main" className="py-4">
      <h1 className="mb-1">Mis Compras</h1>
      <p className="text-muted mb-4">
        Revisa el historial y estado de tus pedidos realizados en Ferretería Los Maestros.
      </p>

      <EstadoCarga cargando={cargando} error={error}>
        {pedidos.length === 0 ? (
          <div className="text-center py-5 border rounded bg-light">
            <p className="mb-2">
              <strong>Todavía no tienes compras registradas.</strong>
            </p>
            <Button as={Link} to="/productos" variant="primary">
              Explorar catálogo
            </Button>
          </div>
        ) : (
          <Table responsive hover className="align-middle">
            <thead>
              <tr>
                <th>N° Pedido</th>
                <th>Fecha</th>
                <th>Entrega</th>
                <th>Estado</th>
                <th>Total</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody>
              {pedidos.map((pedido) => (
                <tr key={pedido.numero}>
                  <td className="fw-semibold">{pedido.numero}</td>
                  <td>{pedido.fecha}</td>
                  <td>{pedido.tipoEntrega}</td>
                  <td>
                    <Badge bg={colorEstado(pedido.estado)}>{pedido.estado}</Badge>
                  </td>
                  <td>{formatearMonto(pedido.total)}</td>
                  <td>
                    <Button
                      as={Link}
                      to={`/mis-compras/${pedido.numero}`}
                      variant="outline-primary"
                      size="sm"
                    >
                      Ver boleta
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </EstadoCarga>
    </Container>
  );
}

export default MisCompras;