import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/useAuth";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Rodemos",
  description:
    "Gestión de rutas, asistencia y control de miembros para moteros y agrupaciones.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full bg-zinc-950 text-zinc-50 flex flex-col font-sans selection:bg-amber-500 selection:text-zinc-950">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
