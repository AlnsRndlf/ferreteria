import { useEffect, useRef, useState } from "react";
import { Alert } from "react-bootstrap";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Ubicación referencial de Ferretería Los Maestros en La Serena, Región de Coquimbo
const COORDENADAS_TIENDA = [-29.9027, -71.2519];
const RADIO_COBERTURA_METROS = 10000; // 10 km (cubre La Serena y parte de Coquimbo)

function crearIcono(color, etiqueta) {
  return L.divIcon({
    className: "",
    html: `<div style="
      background:${color};
      color:#fff;
      width:28px;
      height:28px;
      border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);
      border:2px solid #fff;
      box-shadow:0 2px 6px rgba(0,0,0,0.35);
      display:flex;
      align-items:center;
      justify-content:center;
    "><span style="transform:rotate(45deg);font-size:12px;font-weight:700;">${etiqueta}</span></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28],
  });
}

function MapaCobertura({ altura = "360px" }) {
  const contenedorRef = useRef(null);
  const [consulta, setConsulta] = useState(null);

  useEffect(() => {
    const contenedor = contenedorRef.current;
    if (!contenedor) return;

    const mapa = L.map(contenedor).setView(COORDENADAS_TIENDA, 12);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(mapa);

    // Marcador de la ferretería
    L.marker(COORDENADAS_TIENDA, { icon: crearIcono("#0b3d68", "F") })
      .addTo(mapa)
      .bindPopup(
        "<strong>Ferretería Los Maestros</strong><br/>La Serena, Región de Coquimbo<br/>Radio de despacho: 10 km"
      )
      .openPopup();

    // Zona de cobertura de despacho a domicilio
    L.circle(COORDENADAS_TIENDA, {
      radius: RADIO_COBERTURA_METROS,
      color: "#145da0",
      fillColor: "#2a9d8f",
      fillOpacity: 0.18,
      weight: 2,
    }).addTo(mapa);

    // Al hacer clic en el mapa, el contratista comprueba si su obra está dentro de la cobertura
    let marcadorObra = null;
    const puntoTienda = L.latLng(COORDENADAS_TIENDA);

    mapa.on("click", (evento) => {
      const distanciaMetros = puntoTienda.distanceTo(evento.latlng);
      const dentroCobertura = distanciaMetros <= RADIO_COBERTURA_METROS;
      const distanciaKm = (distanciaMetros / 1000).toFixed(1);

      if (marcadorObra) {
        marcadorObra.setLatLng(evento.latlng);
      } else {
        marcadorObra = L.marker(evento.latlng, {
          icon: crearIcono(dentroCobertura ? "#198754" : "#dc3545", "O"),
        }).addTo(mapa);
      }

      marcadorObra
        .setIcon(crearIcono(dentroCobertura ? "#198754" : "#dc3545", "O"))
        .bindPopup(
          dentroCobertura
            ? `<strong>Dentro de cobertura</strong><br/>A ${distanciaKm} km de la ferretería.`
            : `<strong>Fuera de cobertura</strong><br/>A ${distanciaKm} km (máx. 10 km).`
        )
        .openPopup();

      setConsulta({ distanciaKm, dentroCobertura });
    });

    // Limpieza obligatoria para React StrictMode
    return () => {
      mapa.remove();
    };
  }, []);

  return (
    <div>
      <p className="text-muted small mb-2">
        El círculo azul marca el radio de despacho a domicilio (10 km desde La Serena). Haz clic en
        el mapa para comprobar si tu obra o domicilio está dentro de la zona de entrega.
      </p>

      <div
        ref={contenedorRef}
        className="border rounded shadow-sm"
        style={{ height: altura, width: "100%" }}
        aria-label="Mapa de ubicación y zona de cobertura de despacho en La Serena"
      />

      {consulta && (
        <Alert variant={consulta.dentroCobertura ? "success" : "warning"} className="mt-3 mb-0">
          {consulta.dentroCobertura ? (
            <>
              <strong>¡Dirección dentro de cobertura!</strong> El punto seleccionado está a{" "}
              <strong>{consulta.distanciaKm} km</strong> de Ferretería Los Maestros (despacho
              disponible).
            </>
          ) : (
            <>
              <strong>Fuera del rango de despacho automático.</strong> El punto está a{" "}
              <strong>{consulta.distanciaKm} km</strong> (el límite es 10 km). Puedes elegir{" "}
              <strong>Retiro en tienda</strong> o cotizar envío especial.
            </>
          )}
        </Alert>
      )}
    </div>
  );
}

export default MapaCobertura;