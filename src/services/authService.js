import api from "./api";

// POST /login 
export async function login(correo, password) {
  const { data } = await api.post("/login", { correo, password });
  return data;
}

// POST /register
export async function registrar(nombre, correo, password) {
  const { data } = await api.post("/register", { nombre, correo, password });
  return data;
}

// GET /perfil
export async function obtenerPerfil() {
  const { data } = await api.get("/perfil");
  return data;
}