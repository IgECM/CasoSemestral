import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import Boton from "../components/atoms/Boton";
import { useAuth } from "../hooks/useAuth";
import { obtenerPerfil } from "../services/authService";
import { mensajeError } from "../utils/errores";
import { useTituloPagina } from "../hooks/useTituloPagina";

const COLOR_ROL = {
  ADMIN: "text-bg-danger",
  RECEPCIONISTA: "text-bg-info",
  CLIENTE: "text-bg-primary",
};

function Perfil() {
  useTituloPagina("Mi Perfil");

  const { usuario: usuarioSesion, tieneRol, cerrarSesion } = useAuth();
  const [perfil, setPerfil] = useState(usuarioSesion);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    obtenerPerfil()
      .then((datos) => {
        if (activo) setPerfil(datos);
      })
      .catch((e) => {
        if (activo) setError(mensajeError(e, "No se pudo actualizar el perfil"));
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  if (!perfil) return null;

  return (
    <PlantillaPublica>
      <Container className="py-5">
        <h1 className="titulo-h1 mb-4">Mi perfil</h1>

        {error && (
          <div className="alert alert-warning" role="alert">
            {error}. Se muestran los datos de tu sesión.
          </div>
        )}

        <Row className="g-4 justify-content-center">
          <Col xs={12} lg={6}>
            <section className="card shadow-sm h-100">
              <div className="card-body">
                <h2 className="h5 mb-3">Datos de la cuenta {cargando && <small className="text-muted">(actualizando...)</small>}</h2>
                <dl className="row mb-0">
                  <dt className="col-sm-4">Nombre</dt>
                  <dd className="col-sm-8">{perfil.nombre}</dd>

                  <dt className="col-sm-4">Correo</dt>
                  <dd className="col-sm-8">{perfil.correo}</dd>

                  <dt className="col-sm-4">Rol</dt>
                  <dd className="col-sm-8">
                    <span className={`badge ${COLOR_ROL[perfil.rol] || "text-bg-secondary"}`}>
                      {perfil.rol}
                    </span>
                  </dd>

                  <dt className="col-sm-4">ID de usuario</dt>
                  <dd className="col-sm-8">{perfil.id}</dd>
                </dl>
              </div>
            </section>
          </Col>
        </Row>
      </Container>
    </PlantillaPublica>
  );
}

export default Perfil;