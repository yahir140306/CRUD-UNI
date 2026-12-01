"use client";

import { useEffect, useState } from "react";

interface Medico {
  id_medico: number;
  nombre: string;
  apellido: string;
  especialidad: string;
  telefono: string;
  email: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export default function MedicosPage() {
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  // Campos del formulario
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [especialidad, setEspecialidad] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");

  // Si tiene un número, estamos editando ese médico; si es null, estamos creando
  const [editandoId, setEditandoId] = useState<number | null>(null);

  async function cargarMedicos() {
    setCargando(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/medicos`);
      if (!res.ok) {
        throw new Error("No se pudieron cargar los médicos");
      }
      const data = await res.json();
      setMedicos(data);
    } catch {
      setError(
        "Error al conectar con el servidor. Asegúrate de que el backend esté corriendo en " +
          API_URL,
      );
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    async function obtenerDatos() {
      try {
        const res = await fetch(`${API_URL}/medicos`);
        if (!res.ok) {
          throw new Error("No se pudieron cargar los médicos");
        }
        const data = await res.json();
        setMedicos(data);
      } catch {
        setError(
          "Error al conectar con el servidor. Asegúrate de que el backend esté corriendo en " +
            API_URL,
        );
      } finally {
        setCargando(false);
      }
    }

    obtenerDatos();
  }, []);

  function limpiarFormulario() {
    setNombre("");
    setApellido("");
    setEspecialidad("");
    setTelefono("");
    setEmail("");
    setEditandoId(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMensaje("");

    const datos = { nombre, apellido, especialidad, telefono, email };

    try {
      if (editandoId !== null) {
        // Actualizar médico existente
        const res = await fetch(`${API_URL}/medicos/${editandoId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(datos),
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || data.mensaje || "Error al actualizar");
          return;
        }

        setMensaje("Médico actualizado correctamente");
      } else {
        // Crear nuevo médico
        const res = await fetch(`${API_URL}/medicos`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(datos),
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || data.mensaje || "Error al registrar médico");
          return;
        }

        setMensaje("Médico registrado correctamente");
      }

      limpiarFormulario();
      cargarMedicos();
    } catch {
      setError("Error de conexión al guardar el médico");
    }
  }

  function handleEditar(medico: Medico) {
    setEditandoId(medico.id_medico);
    setNombre(medico.nombre);
    setApellido(medico.apellido);
    setEspecialidad(medico.especialidad);
    setTelefono(medico.telefono || "");
    setEmail(medico.email);
    setError("");
    setMensaje("");
  }

  async function handleEliminar(id: number) {
    const confirmar = window.confirm(
      "¿Estás seguro de que quieres eliminar este médico?",
    );
    if (!confirmar) return;

    setError("");
    setMensaje("");

    try {
      const res = await fetch(`${API_URL}/medicos/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || data.mensaje || "No se pudo eliminar");
        return;
      }

      setMensaje("Médico eliminado correctamente");
      if (editandoId === id) {
        limpiarFormulario();
      }
      cargarMedicos();
    } catch {
      setError("Error de conexión al eliminar el médico");
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-800">Gestión de Médicos</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
      {mensaje && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
          {mensaje}
        </div>
      )}
      <div className="flex">
<form
        onSubmit={handleSubmit}
        className="bg-white p-4 m-1 rounded-lg shadow border border-gray-200 space-y-4"
      >
        <h2 className="text-lg font-semibold text-gray-700">
          {editandoId !== null
            ? `Editando Médico #${editandoId}`
            : "Nuevo Médico"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre
            </label>
            <input
              type="text"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Ana"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Apellido
            </label>
            <input
              type="text"
              required
              value={apellido}
              onChange={(e) => setApellido(e.target.value)}
              placeholder="Ej. López"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Especialidad
            </label>
            <input
              type="text"
              required
              value={especialidad}
              onChange={(e) => setEspecialidad(e.target.value)}
              placeholder="Ej. Cardiología"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Teléfono (opcional)
            </label>
            <input
              type="text"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="Ej. 555-9876"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Correo electrónico
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Ej. ana.lopez@hospital.com"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded cursor-pointer"
          >
            {editandoId !== null ? "Guardar Cambios" : "Agregar Médico"}
          </button>

          {editandoId !== null && (
            <button
              type="button"
              onClick={limpiarFormulario}
              className="bg-gray-400 hover:bg-gray-500 text-white text-sm font-medium px-4 py-2 rounded cursor-pointer"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
      
      {/* Tabla de médicos */}
      <div className="bg-white rounded-lg shadow border border-gray-200 overflow-x-auto">
        {cargando ? (
          <p className="p-6 text-gray-500">Cargando médicos...</p>
        ) : medicos.length === 0 ? (
          <p className="p-6 text-gray-500">No hay médicos registrados.</p>
        ) : (
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-700">
                <th className="p-3">ID</th>
                <th className="p-3">Nombre</th>
                <th className="p-3">Apellido</th>
                <th className="p-3">Especialidad</th>
                <th className="p-3">Teléfono</th>
                <th className="p-3">Email</th>
                <th className="p-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {medicos.map((m) => (
                <tr
                  key={m.id_medico}
                  className="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td className="p-3">{m.id_medico}</td>
                  <td className="p-3 font-medium">{m.nombre}</td>
                  <td className="p-3">{m.apellido}</td>
                  <td className="p-3">{m.especialidad}</td>
                  <td className="p-3">{m.telefono || "-"}</td>
                  <td className="p-3">{m.email}</td>
                  <td className="p-3 flex gap-2">
                    <button
                      onClick={() => handleEditar(m)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white text-xs px-3 py-1 rounded cursor-pointer"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleEliminar(m.id_medico)}
                      className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1 rounded cursor-pointer"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>

      </div>
        );
}