"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import gsap from "gsap";
import { loginUser } from "../../services/authService";
import { isProfileComplete } from "../../services/profileService";

export default function LoginPage() {
  const router = useRouter();
  const containerRef = useRef(null);
  const formRef = useRef(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [rememberMe, setRememberMe] = useState(false);

  // GSAP Animación de entrada
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(formRef.current, {
        opacity: 0,
        y: 20,
        duration: 0.8,
        ease: "power2.out",
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      setRememberMe(checked);
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const result = await loginUser(formData.email, formData.password);

      if (result.success && result.user) {
        // Validar si el perfil está completo
        const profileCheck = await isProfileComplete(result.user.id);

        if (profileCheck.isComplete) {
          // Perfil completo → Dashboard
          setMessage({
            type: "success",
            text: "¡Bienvenido! Redirigiendo...",
          });
          setTimeout(() => {
            router.push("/dashboard");
          }, 800);
        } else {
          // Perfil incompleto → Onboarding
          setMessage({
            type: "success",
            text: "Iniciando configuración de perfil...",
          });
          setTimeout(() => {
            router.push("/onboarding");
          }, 800);
        }
      } else {
        setMessage({ type: "error", text: `Error: ${result.error}` });
      }
    } catch (error) {
      console.error("Login error:", error);
      setMessage({ type: "error", text: "Error al iniciar sesión" });
    } finally {
      setLoading(false);
    }
  };

  return (
    // Contenedor General: Divide en 2 columnas en escritorio
    <div
      className="min-h-screen bg-zinc-950 md:pt-1 md:pl-1 md:pb-1 text-zinc-100 grid grid-cols-1 md:grid-cols-2"
      ref={containerRef}
    >
      {/* ================= LADO IZQUIERDO (ESCRITORIO) ================= */}
      <div
        className="hidden md:flex relative flex-col justify-end p-16 bg-zinc-900 border-r rounded-md border-zinc-800/50 bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(to top, rgba(9, 9, 11, 0.95), rgba(9, 9, 11, 0.3)), url('/images/login/login.jpg')`,
        }}
      >
        <div className="relative z-10 max-w-md">
          <p className="text-amber-500 font-bold uppercase tracking-widest text-xs mb-3">
            Comunidad Oficial
          </p>
          <h2 className="text-3xl font-black text-white uppercase tracking-tight leading-tight">
            No viajas para escapar de la vida, viajas para que la vida no se te
            escape.
          </h2>
        </div>
      </div>

      <div
        className="flex flex-col justify-center items-center p-4 sm:p-8 w-full min-h-screen md:min-h-0 bg-cover bg-center relative md:!bg-none md:bg-zinc-950"
        style={
          // Usamos una pequeña validación: si estás en JS, podemos dejar que Tailwind controle el fondo,
          // pero para asegurar, este inline se pisa con el !md:bg-none de arriba.
          {
            backgroundImage: `linear-gradient(to top, rgba(9, 9, 11, 0.30), rgba(9, 9, 11, 0.50)), url('/images/login/login.jpg')`,
          }
        }
      >
        {/* Capa oscura extra para matar el ruido de la imagen trasera en móviles */}
        <div className="absolute inset-0 bg-black/40 md:hidden pointer-events-none" />

        {/* Tarjeta del Formulario con fondo sólido explícito para romper la transparencia */}
        <div
          className="w-full max-w-md bg-zinc-900/95 md:bg-zinc-950 border border-zinc-800/80 md:border-none rounded-2xl p-8 md:p-0 shadow-2xl md:shadow-none relative z-10"
          ref={formRef}
        >
          {/* Header */}
          <div className="text-center md:text-left mb-8">
            <h1 className="text-3xl font-black tracking-wider text-amber-500 uppercase">
              Rodemos
            </h1>
            <p className="text-zinc-400 mt-2 text-sm font-medium">
              Inicia sesión en tu cuenta y empecemos a rodar
            </p>
          </div>

          {/* Message Alert */}
          {message.text && (
            <div
              className={`p-4 rounded-lg mb-6 text-sm font-medium animate-in fade-in-0 slide-in-from-top-2 ${
                message.type === "success"
                  ? "bg-emerald-950/50 border border-emerald-500 text-emerald-400"
                  : "bg-rose-950/50 border border-rose-500 text-rose-400"
              }`}
              role="alert"
            >
              {message.text}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                Correo Electrónico
              </label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="tu@correo.com"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition-colors focus:ring-1 focus:ring-amber-500/20"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                Contraseña
              </label>
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition-colors focus:ring-1 focus:ring-amber-500/20"
              />
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border border-zinc-800 bg-zinc-950 accent-amber-500 cursor-pointer"
                />
                <span className="text-xs text-zinc-400 group-hover:text-zinc-300 transition-colors">
                  Recuérdame
                </span>
              </label>
              <Link
                href="/forgot-password"
                className="text-xs text-amber-500 hover:text-amber-400 font-semibold transition-colors"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              onMouseEnter={(e) => {
                gsap.to(e.currentTarget, {
                  duration: 0.3,
                  boxShadow: "0 20px 30px rgba(251, 146, 60, 0.3)",
                  y: -2,
                });
              }}
              onMouseLeave={(e) => {
                gsap.to(e.currentTarget, {
                  duration: 0.3,
                  boxShadow: "0 10px 15px rgba(251, 146, 60, 0.15)",
                  y: 0,
                });
              }}
              className="w-full bg-amber-500 hover:bg-amber-600 active:scale-[0.99] disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 font-bold uppercase tracking-widest py-3.5 px-4 rounded-lg transition-colors mt-6 shadow-lg shadow-amber-500/10"
            >
              {loading ? "Iniciando sesión..." : "Iniciar Sesión"}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-zinc-800 text-center md:text-left">
            <p className="text-zinc-400 text-sm">
              ¿No tienes cuenta?{" "}
              <Link
                href="/register"
                className="text-amber-500 hover:text-amber-400 font-semibold transition-colors"
              >
                Regístrate ahora
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
