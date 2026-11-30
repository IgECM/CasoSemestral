import { useState, useEffect, useCallback } from "react";
import {obtenerUsuarios, actualizarUsuario, eliminarUsuario, desactivarUsuario, activarUsuario, crearUsuario} from "../../services/usuariosService";
import { suscribirCambiosUsuarios } from "../../services/tiempoReal";
import { useAuth } from "../../hooks/useAuth";
import { mensajeError } from "../../utils/errores";

const ROLES = ["CLIENTE", "RECEPCIONISTA", "ADMIN"];
const USUARIO_VACIO = { nombre: "", correo: "", password: "", rol: "CLIENTE" };

function AdminUsuarios() {
  const { usuario: usuarioActual } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [idEditando, setIdEditando] = useState(null);
  const [edicion, setEdicion] = useState({ nombre: "", rol: "CLIENTE" });
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [mostrarCrear, setMostrarCrear] = useState(false);
  const [nuevo, setNuevo] = useState(USUARIO_VACIO);

const cargarUsuarios = useCallback(async (silencioso = false) => {
    if (!silencioso) setCargando(true);
    try {
      const lista = await obtenerUsuarios();
      setUsuarios((anterior) => (JSON.stringify(anterior) === JSON.stringify(lista) ? anterior : lista));
    } catch (e) {
      if (!silencioso) setError(mensajeError(e, "No se pudieron cargar los usuarios"));
    } finally {
      if (!silencioso) setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarUsuarios();
  }, [cargarUsuarios]);


  useEffect(() => {
    return suscribirCambiosUsuarios(() => cargarUsuarios(true));
  }, [cargarUsuarios]);


  async function ejecutar(accion, textoExito, textoError) {
    setMensaje("");
    setError("");
    try {
      await accion();
      setMensaje(textoExito);
      await cargarUsuarios();
      return true;
    } catch (e) {
      setError(mensajeError(e, textoError));
      return false;
    }
  }

  async function guardarNuevo(e) {
    e.preventDefault();
    setMensaje("");
    setError("");

    const datos = { ...nuevo, nombre: nuevo.nombre.trim(), correo: nuevo.correo.trim() };
    if (!datos.nombre || !datos.correo || !datos.password) {
      setError("Todos los campos son obligatorios");
      return;
    }
    if (datos.password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    const ok = await ejecutar(
      () => crearUsuario(datos),
      "Usuario creado correctamente",
      "No se pudo crear el usuario"
    );
    if (ok) {
      setNuevo(USUARIO_VACIO);
      setMostrarCrear(false);
    }
  }

  function empezarEdicion(u) {
    setIdEditando(u.id);
    setEdicion({ nombre: u.nombre, rol: u.rol });
  }

  async function guardarEdicion(id) {
    const ok = await ejecutar(
      () => actualizarUsuario(id, edicion),
      "Usuario actualizado correctamente",
      "No se pudo actualizar el usuario"
    );
    if (ok) setIdEditando(null);
  }

  function desactivar(u) {
    if (!window.confirm(`¿Desactivar a ${u.nombre}? No podrá iniciar sesión.`)) return;
    ejecutar(
      () => desactivarUsuario(u.id),
      "Usuario desactivado correctamente",
      "No se pudo desactivar el usuario"
    );
  }

  function reactivar(u) {
    ejecutar(
      () => activarUsuario(u.id),
      "Usuario reactivado correctamente",
      "No se pudo reactivar el usuario"
    );
  }

  function eliminar(u) {
    if (!window.confirm(`¿Eliminar definitivamente a ${u.nombre}? Esta acción no se puede deshacer.`)) return;
    ejecutar(
      () => eliminarUsuario(u.id),
      "Usuario eliminado correctamente",
      "No se pudo eliminar el usuario"
    );
  }

  return (
    <section className="container mt-4 mb-5">
      <h2 className="mb-4">Administración de Usuarios</h2>

      {mensaje !== "" && <div className="alert alert-success" role="status">{mensaje}</div>}
      {error !== "" && <div className="alert alert-danger" role="alert">{error}</div>}

      <div className="mb-4">
        <button type="button" className="btn btn-primary" onClick={() => setMostrarCrear(!mostrarCrear)}>
          {mostrarCrear ? "Cancelar" : "Crear usuario"}
        </button>
      </div>

      {mostrarCrear && (
        <form className="card card-body mb-4" onSubmit={guardarNuevo} noValidate>
          <h3 className="h5 mb-3">Nuevo usuario</h3>
          <div className="row g-3">
            <div className="col-md-6">
              <label htmlFor="nuevo-nombre" className="form-label">Nombre</label>
              <input id="nuevo-nombre" type="text" className="form-control" value={nuevo.nombre}
                onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label htmlFor="nuevo-correo" className="form-label">Correo</label>
              <input id="nuevo-correo" type="email" className="form-control" value={nuevo.correo}
                onChange={(e) => setNuevo({ ...nuevo, correo: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label htmlFor="nuevo-password" className="form-label">Contraseña</label>
              <input id="nuevo-password" type="password" className="form-control" autoComplete="new-password"
                value={nuevo.password} onChange={(e) => setNuevo({ ...nuevo, password: e.target.value })} />
              <div className="form-text">Mínimo 6 caracteres.</div>
            </div>
            <div className="col-md-6">
              <label htmlFor="nuevo-rol" className="form-label">Rol</label>
              <select id="nuevo-rol" className="form-select" value={nuevo.rol}
                onChange={(e) => setNuevo({ ...nuevo, rol: e.target.value })}>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-3">
            <button type="submit" className="btn btn-success">Guardar usuario</button>
          </div>
        </form>
      )}

      <h3 className="mb-3">Listado de Usuarios</h3>

      {cargando && <p className="text-secondary">Cargando usuarios</p>}

      <section className="table-responsive">
        <table className="table table-bordered table-striped align-middle">
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {usuarios.map((u) => {
              const editando = idEditando === u.id;
              const esYo = u.id === usuarioActual?.id;
              const activo = u.activo !== 0;

              return (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>
                    {editando ? (
                      <input type="text" className="form-control form-control-sm" aria-label="Nombre"
                        value={edicion.nombre} onChange={(e) => setEdicion({ ...edicion, nombre: e.target.value })} />
                    ) : u.nombre}
                  </td>
                  <td>{u.correo}</td>
                  <td>
                    {editando ? (
                      <select className="form-select form-select-sm" aria-label="Rol" disabled={esYo}
                        value={edicion.rol} onChange={(e) => setEdicion({ ...edicion, rol: e.target.value })}>
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    ) : u.rol}
                  </td>
                  <td>
                    <span className={`badge ${activo ? "text-bg-success" : "text-bg-secondary"}`}>
                      {activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="text-nowrap">
                    {editando ? (
                      <>
                        <button className="btn btn-success btn-sm me-2" onClick={() => guardarEdicion(u.id)}>Guardar</button>
                        <button className="btn btn-outline-secondary btn-sm" onClick={() => setIdEditando(null)}>Cancelar</button>
                      </>
                    ) : (
                      <>
                        <button className="btn btn-primary btn-sm me-2" onClick={() => empezarEdicion(u)}>Editar</button>
                        {activo ? (
                          <button className="btn btn-warning btn-sm me-2" disabled={esYo} onClick={() => desactivar(u)}>Desactivar</button>
                        ) : (
                          <button className="btn btn-outline-success btn-sm me-2" onClick={() => reactivar(u)}>Reactivar</button>
                        )}
                        <button className="btn btn-danger btn-sm" disabled={esYo} onClick={() => eliminar(u)}>Eliminar</button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
            {!cargando && usuarios.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center text-secondary">No hay usuarios registrados.</td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </section>
  );
}

export default AdminUsuarios;