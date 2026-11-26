import { Container, Row, Col } from "react-bootstrap";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import FormLogin from "../components/organism/FormLogin";
import { useTituloPagina } from '../hooks/useTituloPagina';


function InicioSesion() {
  useTituloPagina('Inicio de Sesion')
  const { estaAutenticado } = useAuth();
  const ubicacion = useLocation();

  // Si ya hay sesión iniciada no tiene sentido mostrar el login.
  if (estaAutenticado) {
    return <Navigate to={ubicacion.state?.desde || "/perfil"} replace />;
  }
  
  return (
    <Container fluid className=" login-container d-flex flex-column align-items-center justify-content-center min-vh-100">
      <Row className="w-100 justify-content-center mw-100 ">
          <Col xs={12} md={6} lg={4} className="login-columna">
            <FormLogin />
          </Col>
      </Row>
    </Container>
  );
}

export default InicioSesion;