import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Bienvenido
        </h1>
        <p className="text-gray-600">
          Elige qué deseas gestionar:
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-semibold text-blue-700 mb-2">
              Hospitales
            </h2>
            <p className="text-gray-600 text-sm mb-4">
              Ver la lista de hospitales, registrar nuevos, editar su
              información o eliminarlos.
            </p>
          </div>
          <Link
            href="/hospitales"
            className="inline-block text-center bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded"
          >
            Ir a Hospitales
          </Link>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border border-gray-200 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-semibold text-green-700 mb-2">
              Médicos
            </h2>
            <p className="text-gray-600 text-sm mb-4">
              Ver la lista de médicos, registrar nuevos especialistas,
              actualizar sus datos o eliminarlos.
            </p>
          </div>
          <Link
            href="/medicos"
            className="inline-block text-center bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded"
          >
            Ir a Médicos
          </Link>
        </div>
      </div>
    </div>
  );
}
