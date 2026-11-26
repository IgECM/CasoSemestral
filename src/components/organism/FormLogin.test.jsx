import { describe, it, expect, vi } from "vitest";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import FormLogin from "./FormLogin";

const navegarMock = vi.hoisted(() => vi.fn());
const iniciarSesionMock = vi.hoisted(() => vi.fn());
const registrarUsuarioMock = vi.hoisted(() => vi.fn());

vi.mock("react-router-dom", () => ({
  useNavigate: () => navegarMock,
  useLocation: () => ({ state: null }),
}));

vi.mock("../../hooks/useAuth", () => ({
  useAuth: () => ({
    iniciarSesion: iniciarSesionMock,
    registrarUsuario: registrarUsuarioMock,
  }),
}));

function escribir(label, valor) {
  fireEvent.change(screen.getByLabelText(label), { target: { value: valor } });
}

function enviar() {
  const boton = screen.getByRole("button", { name: /Iniciar Sesión|Registrarse/ });
  fireEvent.submit(boton.closest("form"));
}

describe("Pruebas unitarias organismo FormLogin", () => {
  beforeEach(() => {
    navegarMock.mockReset();
    iniciarSesionMock.mockReset();
    registrarUsuarioMock.mockReset();
  });

  it("8. Muestra un mensaje de error y no navega si se envia sin correo", () => {
    render(<FormLogin />);

    const botonIngresar = screen.getByRole("button", { name: "Iniciar Sesión" });
    fireEvent.submit(botonIngresar.closest("form"));

    expect(screen.getByRole("alert")).toHaveTextContent("Escribe tu correo:");
    expect(navegarMock).not.toHaveBeenCalled();
    expect(iniciarSesionMock).not.toHaveBeenCalled();
  });

  it("11. Inicia sesion con el backend y navega al perfil", async () => {
    iniciarSesionMock.mockResolvedValue({ nombre: "Ana", rol: "CLIENTE" });
    render(<FormLogin />);

    escribir("Correo Electronico", "ana@correo.com");
    escribir("Contraseña", "123456");
    enviar();

    await waitFor(() =>
      expect(iniciarSesionMock).toHaveBeenCalledWith("ana@correo.com", "123456")
    );
    expect(navegarMock).toHaveBeenCalledWith("/perfil", { replace: true });
  });

  it("12. Muestra el error del backend y no navega si las credenciales son incorrectas", async () => {
    iniciarSesionMock.mockRejectedValue({
      response: { status: 401, data: { mensaje: "Correo o contraseña incorrectos" } },
    });
    render(<FormLogin />);

    escribir("Correo Electronico", "noexiste@correo.com");
    escribir("Contraseña", "123456");
    enviar();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Correo o contraseña incorrectos"
    );
    expect(navegarMock).not.toHaveBeenCalled();
  });

  it("13. Registra un usuario y vuelve al modo iniciar sesion", async () => {
    registrarUsuarioMock.mockResolvedValue({ mensaje: "Usuario registrado exitosamente" });
    render(<FormLogin />);

    fireEvent.click(screen.getByRole("button", { name: "Regístrate aqui" }));
    escribir("Nombre", "Ana");
    escribir("Correo Electronico", "ana@correo.com");
    escribir("Contraseña", "123456");
    enviar();

    await waitFor(() =>
      expect(registrarUsuarioMock).toHaveBeenCalledWith("Ana", "ana@correo.com", "123456")
    );
    expect(await screen.findByRole("alert")).toHaveTextContent("Usuario registrado correctamente");
    expect(screen.getByRole("heading", { name: "Iniciar Sesión" })).toBeInTheDocument();
  });

  it("14. Muestra el error del backend si el correo ya esta registrado", async () => {
    registrarUsuarioMock.mockRejectedValue({
      response: { status: 409, data: { mensaje: "El correo ya se encuentra registrado" } },
    });
    render(<FormLogin />);

    fireEvent.click(screen.getByRole("button", { name: "Regístrate aqui" }));
    escribir("Nombre", "Ana");
    escribir("Correo Electronico", "ana@correo.com");
    escribir("Contraseña", "123456");
    enviar();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "El correo ya se encuentra registrado"
    );
  });
});
