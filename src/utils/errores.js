// Convierte un error de Axios en un mensaje entendible para el usuario.
export function mensajeError(error, mensajePorDefecto = "Ocurrió un error inesperado") {
  if (error?.response?.data?.mensaje) {
    return error.response.data.mensaje;
  }
  if (error?.request && !error?.response) {
    return "No se pudo conectar con el servidor. Intenta nuevamente más tarde.";
  }
  return mensajePorDefecto;
}