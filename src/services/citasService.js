
import api from "./api";

// Registrar una nueva cita
export async function guardarCita(datosCita) {
  const respuesta = await api.post("/citas", datosCita);
  return respuesta.data;
}

// Obtener citas del usuario autenticado
export async function obtenerMisCitas() {
  const respuesta = await api.get("/citas");
  return respuesta.data;
}

// Cancelar una cita
export async function cancelarCita(id) {
  const respuesta = await api.patch(
    `/citas/${id}/cancelar`
  );

  return respuesta.data;
}
