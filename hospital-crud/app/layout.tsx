import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hospital CRUD - Frontend",
  description: "Frontend sencillo para gestionar hospitales y médicos",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-gray-100 text-gray-900">
        <nav className="bg-blue-600 text-white shadow">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <Link href="/" className="text-lg font-bold">
              Sistema Hospitalario
            </Link>
            <div className="flex gap-4 text-sm font-medium">
              <Link href="/" className="hover:underline">
                Inicio
              </Link>
              <Link href="/hospitales" className="hover:underline">
                Hospitales
              </Link>
              <Link href="/medicos" className="hover:underline">
                Médicos
              </Link>
            </div>
          </div>
        </nav>

        <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
