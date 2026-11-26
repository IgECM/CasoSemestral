import { useNavigate } from 'react-router-dom';
import Boton from '../components/atoms/Boton';
import PlantillaPublica from '../components/templates/PlantillaPublica';
import { useTituloPagina } from '../hooks/useTituloPagina';

function AccesoDenegado() {
  const navigate = useNavigate();
  useTituloPagina("Acceso Denegado")

  return (
    <PlantillaPublica>
      <div className="contenedor-no-encontrada login-container">
        <h1 className="titulo-h1">
          Error 403: No tienes permisos para ver esta página
        </h1>

        <Boton
          texto="Regresar a la página principal"
          variante="primary"
          onClick={() => navigate('/')}
        />
      </div>
    </PlantillaPublica>
  );
}

export default AccesoDenegado;