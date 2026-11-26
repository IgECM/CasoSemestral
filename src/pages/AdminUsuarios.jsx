import PlantillaPublica from "../components/templates/PlantillaPublica";
import AdminUsuariosOrganismo from "../components/organism/AdminUsuarios";
import { useTituloPagina } from '../hooks/useTituloPagina';

function AdminUsuarios() {
  useTituloPagina('Administrar Usuarios')

  return (
    <PlantillaPublica>
      <AdminUsuariosOrganismo />
    </PlantillaPublica>
  );
}

export default AdminUsuarios;
