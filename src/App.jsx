import './App.css'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from './context/AuthContext';
import RutaProtegida from './routes/RutaProtegida';
import Inicio from "./pages/Inicio";
import InicioSesion from "./pages/InicioSesion";
import Servicios from "./pages/Servicios";
import NoEncontrada from './pages/NoEncontrada';
import AccesoDenegado from './pages/AccesoDenegado';
import SolicitarCita from './pages/SolicitarCita'
import MisCitas from './pages/MisCitas'
import Nosotros from './pages/Nosotros'
import AdminUsuarios from './pages/AdminUsuarios'
import Perfil from './pages/Perfil'


function App() {
  return (
    <AuthProvider>
        <BrowserRouter>
          <Routes>

            {/* Rutas públicas */}
            <Route path="/" element={<Inicio />} />
            <Route path="/login" element={<InicioSesion />} />
            <Route path="/nosotros" element={<Nosotros />} />
            <Route path="/servicios" element={<Servicios />} />
            <Route path="/acceso-denegado" element={<AccesoDenegado />} />
            <Route path="/solicitar-cita" element={<SolicitarCita />} />

            {/* Requieren iniciar sesión */}
            <Route
              path="/perfil"
              element={<RutaProtegida><Perfil /></RutaProtegida>}
            />
            <Route
              path="/miscitas"
              element={<RutaProtegida><MisCitas /></RutaProtegida>}
            />

            {/* Solo ADMIN */}
            <Route
              path="/admin/usuarios"
              element={<RutaProtegida roles={["ADMIN"]}><AdminUsuarios /></RutaProtegida>}
            />

            <Route path="*" element={<NoEncontrada />} />

          </Routes>
        </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
