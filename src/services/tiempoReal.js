// Conexión en tiempo real con el backend usando Server-Sent Events
import api from "./api";
import { leerSesion } from "../utils/sesion";

export function suscribirCambiosUsuarios(onCambio) {
  const sesion = leerSesion();
  if (!sesion?.token) return () => {};

  // EventSource no permite enviar headers, por eso el token va en la URL.
  const url = `${api.defaults.baseURL}/usuarios/eventos?token=${encodeURIComponent(sesion.token)}`;
  const fuente = new EventSource(url);

  fuente.addEventListener("usuarios-cambiaron", () => onCambio());

  let primeraConexion = true;
  fuente.addEventListener("conectado", () => {
    if (primeraConexion) {
      primeraConexion = false;
      return;
    }
    onCambio();
  });

  return () => fuente.close();
}