"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import gsap from "gsap";
import { registerUser } from "../../services/authService";
import { isProfileComplete } from "../../services/profileService";

export default function RegisterPage() {
  const router = useRouter();
  const formRef = useRef(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    passwordConfirm: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // GSAP Animación de entrada
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (formRef.current) {
        gsap.from(formRef.current, {
          opacity: 0,
          y: 20,
          duration: 0.8,
          ease: "power2.out",
        });
      }
    });

    return () => ctx.revert();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    // Validar que las contraseñas coincidan
    if (formData.password !== formData.passwordConfirm) {
      setMessage({ type: "error", text: "Las contraseñas no coinciden" });
      setLoading(false);
      return;
    }

    try {
      // Consumimos el servicio de backend de manera aislada
      const result = await registerUser(
        formData.email,
        formData.password,
        formData.fullName,
      );

      if (result.success && result.data?.user) {
        // Nuevo usuario siempre va a onboarding (perfil incompleto)
        setMessage({
          type: "success",
          text: "¡Registro exitoso! Completemos tu perfil...",
        });
        setFormData({
          fullName: "",
          email: "",
          password: "",
          passwordConfirm: "",
        });
        // Esperar 1.5 segundos para mostrar el mensaje antes de redirigir
        setTimeout(() => {
          router.push("/onboarding");
        }, 1500);
      } else {
        setMessage({ type: "error", text: `Error: ${result.error}` });
      }
    } catch (error) {
      console.error("Register error:", error);
      setMessage({ type: "error", text: "Error al registrarse" });
    } finally {
      setLoading(false);
    }
  };

  return (
    // Contenedor principal: Grilla de 2 columnas en escritorios (md:)
    <div className="min-h-screen bg-zinc-950 text-zinc-100 grid grid-cols-1 md:grid-cols-2">
      {/* LADO IZQUIERDO: Contenedor para tu Imagen de Registro */}
      {/* Puedes manejar una imagen distinta a la del login para dar variedad */}
      <div
        className="hidden md:flex relative flex-col justify-end p-12 bg-zinc-900 border-r border-zinc-800 bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(to top, rgba(9, 9, 11, 0.9), rgba(9, 9, 11, 0.2)), url('/images/register/register.jpg')`,
        }}
      >
        {/* Texto superpuesto enfocado en unión y comunidad */}
        <div className="relative z-10 max-w-md">
          <p className="text-amber-500 font-bold uppercase tracking-widest text-xs mb-2">
            Únete a la Ruta
          </p>
          <h2 className="text-3xl font-black text-white uppercase tracking-tight">
            El asfalto nos une, las historias nos definen. Gestiona tu grupo y
            rueda seguro.
          </h2>
        </div>
      </div>

      {/* LADO DERECHO: Formulario de Registro */}
      <div className="flex flex-col justify-center items-center p-6 sm:p-12 w-full">
        <div
          className="w-full max-w-md bg-zinc-900 md:bg-transparent border border-zinc-800 md:border-none rounded-2xl p-8 md:p-0 shadow-xl md:shadow-none"
          ref={formRef}
        >
          {/* Header */}
          <div className="text-center md:text-left mb-8">
            <h1 className="text-3xl font-black tracking-wider text-amber-500 uppercase">
              Rodemos
            </h1>
            <p className="text-zinc-400 mt-2 text-sm">
              Crea tu cuenta de motero y prepárate para la ruta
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
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                Nombre Completo
              </label>
              <input
                type="text"
                name="fullName"
                required
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Ej: Pedro Pérez"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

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
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition-colors"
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
                minLength="6"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition-colors"
              />
              <p className="text-xs text-zinc-500 mt-1">Mínimo 6 caracteres</p>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                Confirmar Contraseña
              </label>
              <input
                type="password"
                name="passwordConfirm"
                required
                value={formData.passwordConfirm}
                onChange={handleChange}
                placeholder="••••••••"
                minLength="6"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition-colors"
              />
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
              className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 font-bold uppercase tracking-widest py-3 px-4 rounded-lg transition-colors mt-6 shadow-lg shadow-amber-500/10"
            >
              {loading ? "Registrando..." : "Registrarse"}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-8 pt-8 border-t border-zinc-800 text-center md:text-left">
            <p className="text-zinc-400 text-sm">
              ¿Ya tienes cuenta?{" "}
              <Link
                href="/login"
                className="text-amber-500 hover:text-amber-400 font-semibold transition-colors"
              >
                Inicia sesión
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
