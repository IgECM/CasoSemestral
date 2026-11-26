// Manejo de la sesión en el navegador. Se guarda en localStorage para que sobreviva a recargas de pagina.
export const CLAVE_SESION = "sesion_veterinaria";

export function guardarSesion(sesion) {
  localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
}

export function leerSesion() {
  try {
    const guardada = localStorage.getItem(CLAVE_SESION);
    return guardada ? JSON.parse(guardada) : null;
  } catch {
    return null;
  }
}

export function borrarSesion() {
  localStorage.removeItem(CLAVE_SESION);
}

// Lee el campo "exp" (segundos) del payload del JWT sin librerías externas.
export function tokenExpirado(token) {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(payload));
    if (!exp) return false;
    return exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}