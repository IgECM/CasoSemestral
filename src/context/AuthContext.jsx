import { createContext, useState, useEffect } from "react";
import * as authService from "../services/authService";
import { guardarSesion, leerSesion, borrarSesion, tokenExpirado } from "../utils/sesion";

export const AuthContext = createContext(null);

// Lee la sesión guardada; si el token ya venció la descarta.
function sesionInicial() {
  const sesion = leerSesion();
  if (sesion?.token && !tokenExpirado(sesion.token)) {
    return sesion;
  }
  borrarSesion();
  return null;
}

export function AuthProvider(props) {
  const [sesion, setSesion] = useState(sesionInicial);

  const usuario = sesion?.usuario || null;
  const token = sesion?.token || null;


  useEffect(() => {
    if (!token) return;

    authService
      .obtenerPerfil()
      .then((perfil) => {
        const nueva = { token, usuario: perfil };
        guardarSesion(nueva);
        setSesion(nueva);
      })
      .catch(() => {
      });
  }, [token]);

  // Cierra la sesión cuando el backend responde 401 (token vencido).
  useEffect(() => {
    function alExpirar() {
      setSesion(null);
    }
    window.addEventListener("sesion-expirada", alExpirar);
    return () => window.removeEventListener("sesion-expirada", alExpirar);
  }, []);

  async function iniciarSesion(correo, password) {
    const datos = await authService.login(correo, password);
    const nueva = { token: datos.token, usuario: datos.usuario };
    guardarSesion(nueva);
    setSesion(nueva);
    return datos.usuario;
  }

  async function registrarUsuario(nombre, correo, password) {
    return authService.registrar(nombre, correo, password);
  }

  function cerrarSesion() {
    borrarSesion();
    setSesion(null);
  }

  function tieneRol(...roles) {
    return usuario !== null && roles.includes(usuario.rol);
  }

  return (
    <AuthContext.Provider
      value={{
        usuario,
        token,
        estaAutenticado: usuario !== null,
        esAdmin: usuario?.rol === "ADMIN",
        tieneRol,
        iniciarSesion,
        registrarUsuario,
        cerrarSesion,
      }}
    >
      {props.children}
    </AuthContext.Provider>
  );
}
