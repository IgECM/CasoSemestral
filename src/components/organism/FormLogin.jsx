import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Boton from "../atoms/Boton";
import CampoFormulario from "../molecules/CampoFormulario";
import { useAuth } from "../../hooks/useAuth";
import { mensajeError } from "../../utils/errores";

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function FormLogin() {
  const [esRegistro, setEsRegistro] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nombre, setNombre] = useState("");
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });
  const [enviando, setEnviando] = useState(false);

  const navigate = useNavigate();
  const ubicacion = useLocation();
  const { iniciarSesion, registrarUsuario } = useAuth();

  // Si el usuario venía de una ruta protegida, vuelve a ella después de iniciar sesión.
  const destino = ubicacion?.state?.desde || "/perfil";

  function mostrarError(texto) {
    setMensaje({ tipo: "danger", texto });
  }

  function cambiarModo() {
    setEsRegistro(!esRegistro);
    setMensaje({ tipo: "", texto: "" });
  }

  async function manejarEnvio(e) {
    e.preventDefault();

    if (email.trim() === "") {
      mostrarError("Escribe tu correo:");
      return;
    }

    if (!REGEX_CORREO.test(email.trim())) {
      mostrarError("El correo no tiene un formato válido");
      return;
    }

    if (password === "") {
      mostrarError("Escribe tu contraseña:");
      return;
    }

    if (esRegistro) {
      if (nombre.trim() === "") {
        mostrarError("Escribe tu nombre:");
        return;
      }
      if (password.length < 6) {
        mostrarError("La contraseña debe tener al menos 6 caracteres");
        return;
      }
    }

    setEnviando(true);
    setMensaje({ tipo: "", texto: "" });

    try {
      if (esRegistro) {
        await registrarUsuario(nombre.trim(), email.trim(), password);
        setEsRegistro(false);
        setPassword("");
        setMensaje({
          tipo: "success",
          texto: "Usuario registrado correctamente. Ahora inicia sesión.",
        });
      } else {
        await iniciarSesion(email.trim(), password);
        navigate(destino, { replace: true });
      }
    } catch (error) {
      mostrarError(
        mensajeError(
          error,
          esRegistro ? "No se pudo registrar el usuario" : "No se pudo iniciar sesión"
        )
      );
    } finally {
      setEnviando(false);
    }
  }

  let titulo = "Iniciar Sesión";
  let textoBoton = "Iniciar Sesión";
  let textoEnlace = "Regístrate aqui";

  if (esRegistro) {
    titulo = "Crear Cuenta";
    textoBoton = "Registrarse";
    textoEnlace = "Inicia Sesión aqui";
  }

  return (
    <form
      onSubmit={manejarEnvio}
      noValidate
      className="FormLogin w-auto p-4 border-0 shadow-sm rounded-3 bg-white"
    >
      <h2 className="mb-4 mt-2 fs-3 text-dark">{titulo}</h2>

      {mensaje.texto !== "" && (
        <section className={`alert alert-${mensaje.tipo} py-2`} role="alert">
          {mensaje.texto}
        </section>
      )}

      {esRegistro && (
        <CampoFormulario
          name="nombre"
          label="Nombre"
          varianteLabel="form-label text-start d-block fw-semibold"
          placeholder="Ingresa tu nombre completo"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
        />
      )}

      <CampoFormulario
        name="email"
        type="email"
        label="Correo Electronico"
        varianteLabel="form-label text-start d-block fw-semibold"
        placeholder="ejemplo@correo.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <CampoFormulario
        className="mb-5"
        name="password"
        type="password"
        label="Contraseña"
        varianteLabel="form-label text-start d-block fw-semibold"
        placeholder="Ingresa tu contraseña"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />

      <section className="d-grid gap-2 mb-3 mt-4">
        <Boton
          texto={enviando ? "Procesando..." : textoBoton}
          disabled={enviando}
        />
      </section>

      <section className="text-center">
        <Boton
          texto={textoEnlace}
          type="button"
          variante="link text-decoration-none p-0"
          onClick={cambiarModo}
          disabled={enviando}
        />
      </section>
    </form>
  );
}

export default FormLogin;