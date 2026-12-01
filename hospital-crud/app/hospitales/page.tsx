"use client";

import { useEffect, useState } from "react";

interface Hospital {
  id_hospital: number;
  nombre: string;
  direccion: string;
  ciudad: string;
  telefono: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export default function HospitalesPage() {
  const [hospitales, setHospitales] = useState<Hospital[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  // Campos del formulario
  const [nombre, setNombre] = useState("");
  const [direccion, setDireccion] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [telefono, setTelefono] = useState("");

  // Si tiene un número, estamos editando ese hospital; si es null, estamos creando
  const [editandoId, setEditandoId] = useState<number | null>(null);

  async function cargarHospitales() {
    setCargando(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/hospitales`);
      if (!res.ok) {
        throw new Error("No se pudieron cargar los hospitales");
      }
      const data = await res.json();
      setHospitales(data);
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
        const res = await fetch(`${API_URL}/hospitales`);
        if (!res.ok) {
          throw new Error("No se pudieron cargar los hospitales");
        }
        const data = await res.json();
        setHospitales(data);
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
    setDireccion("");
    setCiudad("");
    setTelefono("");
    setEditandoId(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMensaje("");

    const datos = { nombre, direccion, ciudad, telefono };

    try {
      if (editandoId !== null) {
        // Actualizar hospital existente
        const res = await fetch(`${API_URL}/hospitales/${editandoId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(datos),
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || data.mensaje || "Error al actualizar");
          return;
        }

        setMensaje("Hospital actualizado correctamente");
      } else {
        // Crear nuevo hospital
        const res = await fetch(`${API_URL}/hospitales`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(datos),
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || data.mensaje || "Error al crear hospital");
          return;
        }

        setMensaje("Hospital agregado correctamente");
      }

      limpiarFormulario();
      cargarHospitales();
    } catch {
      setError("Error de conexión al guardar el hospital");
    }
  }

  function handleEditar(hospital: Hospital) {
    setEditandoId(hospital.id_hospital);
    setNombre(hospital.nombre);
    setDireccion(hospital.direccion);
    setCiudad(hospital.ciudad);
    setTelefono(hospital.telefono);
    setError("");
    setMensaje("");
  }

  async function handleEliminar(id: number) {
    const confirmar = window.confirm(
      "¿Estás seguro de que quieres eliminar este hospital?",
    );
    if (!confirmar) return;

    setError("");
    setMensaje("");

    try {
      const res = await fetch(`${API_URL}/hospitales/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || data.mensaje || "No se pudo eliminar");
        return;
      }

      setMensaje("Hospital eliminado correctamente");
      if (editandoId === id) {
        limpiarFormulario();
      }
      cargarHospitales();
    } catch {
      setError("Error de conexión al eliminar el hospital");
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">
        Gestión de Hospitales
      </h1>

      {/* Mensajes de error o éxito */}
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

      {/* Formulario para crear o editar */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow border border-gray-200 space-y-4"
      >
        <h2 className="text-lg font-semibold text-gray-700">
          {editandoId !== null
            ? `Editando Hospital #${editandoId}`
            : "Nuevo Hospital"}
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
              placeholder="Ej. Hospital General"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dirección
            </label>
            <input
              type="text"
              required
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
              placeholder="Ej. Av. Central 123"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ciudad
            </label>
            <input
              type="text"
              required
              value={ciudad}
              onChange={(e) => setCiudad(e.target.value)}
              placeholder="Ej. Ciudad de México"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Teléfono
            </label>
            <input
              type="text"
              required
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="Ej. 555-1234"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded cursor-pointer"
          >
            {editandoId !== null ? "Guardar Cambios" : "Agregar Hospital"}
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

      {/* Tabla de hospitales */}
      <div className="bg-white rounded-lg shadow border border-gray-200 overflow-x-auto">
        {cargando ? (
          <p className="p-6 text-gray-500">Cargando hospitales...</p>
        ) : hospitales.length === 0 ? (
          <p className="p-6 text-gray-500">No hay hospitales registrados.</p>
        ) : (
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-700">
                <th className="p-3">ID</th>
                <th className="p-3">Nombre</th>
                <th className="p-3">Dirección</th>
                <th className="p-3">Ciudad</th>
                <th className="p-3">Teléfono</th>
                <th className="p-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {hospitales.map((h) => (
                <tr
                  key={h.id_hospital}
                  className="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td className="p-3">{h.id_hospital}</td>
                  <td className="p-3 font-medium">{h.nombre}</td>
                  <td className="p-3">{h.direccion}</td>
                  <td className="p-3">{h.ciudad}</td>
                  <td className="p-3">{h.telefono}</td>
                  <td className="p-3 flex gap-2">
                    <button
                      onClick={() => handleEditar(h)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white text-xs px-3 py-1 rounded cursor-pointer"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleEliminar(h.id_hospital)}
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
  );
}
