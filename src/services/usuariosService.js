import api from "./api";

// Todas estas rutas requieren token con rol ADMIN.

// GET /usuarios
export async function obtenerUsuarios() {
  const { data } = await api.get("/usuarios");
  return data;
}

// POST /usuarios  (crea un usuario; body: nombre, correo, password, rol)
export async function crearUsuario(datos) {
  const { data } = await api.post("/usuarios", datos);
  return data;
}

// PUT /usuarios/:id  (nombre, rol y activo)
export async function actualizarUsuario(id, datos) {
  const { data } = await api.put(`/usuarios/${id}`, datos);
  return data;
}

// DELETE /usuarios/:id  (borra el usuario)
export async function eliminarUsuario(id) {
  const { data } = await api.delete(`/usuarios/${id}`);
  return data;
}

// PATCH /usuarios/desactivar/:id  (desactiva el usuario)
export async function desactivarUsuario(id) {
  const { data } = await api.patch(`/usuarios/desactivar/${id}`);
  return data;
}

// PATCH /usuarios/activar/:id  (activa el usuario)
export async function activarUsuario(id) {
  const { data } = await api.patch(`/usuarios/activar/${id}`);
  return data;
}