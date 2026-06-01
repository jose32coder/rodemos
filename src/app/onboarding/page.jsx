"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/useAuth";
import {
  updateUserProfile,
  isProfileComplete,
} from "@/services/profileService";

export default function OnboardingPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [formData, setFormData] = useState({
    blood_type: "",
    emergency_contact_name: "",
    emergency_contact_phone: "",
    bike_model: "", // Campo adicional para referencia (no se guarda en profiles)
  });
  const [step, setStep] = useState(1); // 1: Emergencia, 2: Moto
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Redireccionar si no está autenticado
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  // Verificar si el perfil ya está completo
  useEffect(() => {
    const checkProfile = async () => {
      if (user?.id) {
        const { isComplete } = await isProfileComplete(user.id);
        if (isComplete) {
          router.push("/dashboard");
        }
      }
    };
    checkProfile();
  }, [user, router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleNext = async (e) => {
    e.preventDefault();

    if (step === 1) {
      // Validar datos de emergencia
      if (
        !formData.blood_type ||
        !formData.emergency_contact_name ||
        !formData.emergency_contact_phone
      ) {
        setMessage({
          type: "error",
          text: "Por favor completa todos los campos",
        });
        return;
      }
      setMessage({ type: "", text: "" });
      setStep(2);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });

    try {
      const result = await updateUserProfile(user.id, {
        blood_type: formData.blood_type,
        emergency_contact_name: formData.emergency_contact_name,
        emergency_contact_phone: formData.emergency_contact_phone,
      });

      if (result.success) {
        setMessage({
          type: "success",
          text: "Perfil completado. Redirigiendo...",
        });
        setTimeout(() => {
          router.push("/dashboard");
        }, 1500);
      } else {
        setMessage({ type: "error", text: `Error: ${result.error}` });
      }
    } catch (error) {
      setMessage({ type: "error", text: "Error al guardar perfil" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-amber-500 border-t-transparent animate-spin mx-auto mb-4"></div>
          <p className="text-zinc-400">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-2">Bienvenido</h1>
          <p className="text-zinc-400">Necesitamos algunos datos importantes</p>
        </div>

        {/* Progress Indicator */}
        <div className="flex gap-2 mb-8">
          <div
            className={`h-1 flex-1 rounded-full transition-all ${step >= 1 ? "bg-amber-500" : "bg-zinc-800"}`}
          ></div>
          <div
            className={`h-1 flex-1 rounded-full transition-all ${step >= 2 ? "bg-amber-500" : "bg-zinc-800"}`}
          ></div>
        </div>

        <form
          onSubmit={step === 1 ? handleNext : handleSubmit}
          className="space-y-6"
        >
          {/* Step 1: Emergencia */}
          {step === 1 && (
            <div className="space-y-6 animate-fadeIn">
              <h2 className="text-xl font-semibold">
                Información de Emergencia
              </h2>
              <p className="text-sm text-zinc-400">
                Estos datos son vitales para tu seguridad en ruta
              </p>

              {/* Tipo de Sangre */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Tipo de Sangre
                </label>
                <select
                  name="blood_type"
                  value={formData.blood_type}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-lg focus:outline-none focus:border-amber-500 transition-colors"
                  required
                >
                  <option value="">Selecciona tu tipo</option>
                  <option value="O+">O+ (Positivo)</option>
                  <option value="O-">O- (Negativo)</option>
                  <option value="A+">A+ (Positivo)</option>
                  <option value="A-">A- (Negativo)</option>
                  <option value="B+">B+ (Positivo)</option>
                  <option value="B-">B- (Negativo)</option>
                  <option value="AB+">AB+ (Positivo)</option>
                  <option value="AB-">AB- (Negativo)</option>
                </select>
              </div>

              {/* Nombre Contacto */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Contacto de Emergencia (coloca en parentesis tu relación, ej:
                  María García (esposa))
                </label>
                <input
                  type="text"
                  name="emergency_contact_name"
                  value={formData.emergency_contact_name}
                  onChange={handleChange}
                  placeholder="Ej: María García"
                  className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-lg focus:outline-none focus:border-amber-500 transition-colors"
                  required
                />
              </div>

              {/* Teléfono Contacto */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Teléfono de Emergencia
                </label>
                <input
                  type="tel"
                  name="emergency_contact_phone"
                  value={formData.emergency_contact_phone}
                  onChange={handleChange}
                  placeholder="Ej: 0412345678"
                  className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-lg focus:outline-none focus:border-amber-500 transition-colors"
                  required
                />
              </div>
            </div>
          )}

          {/* Step 2: Información de Moto */}
          {step === 2 && (
            <div className="space-y-6 animate-fadeIn">
              <h2 className="text-xl font-semibold">Información de tu Moto</h2>
              <p className="text-sm text-zinc-400">
                Para que el grupo conozca tu moto
              </p>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Modelo de tu Moto
                </label>
                <input
                  type="text"
                  name="bike_model"
                  value={formData.bike_model}
                  onChange={handleChange}
                  placeholder="Ej: Honda CB500F"
                  className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-lg focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
                <p className="text-sm text-zinc-400">
                  Nota: Después podrás agregar documentos (licencia, seguro,
                  etc.) en tu perfil.
                </p>
              </div>

              {/* Message */}
              {message.text && (
                <div
                  className={`p-4 rounded-lg text-sm ${
                    message.type === "success"
                      ? "bg-green-900/30 border border-green-600 text-green-300"
                      : "bg-red-900/30 border border-red-600 text-red-300"
                  }`}
                >
                  {message.text}
                </div>
              )}
            </div>
          )}

          {/* Message - Step 1 */}
          {step === 1 && message.text && (
            <div
              className={`p-4 rounded-lg text-sm ${
                message.type === "success"
                  ? "bg-green-900/30 border border-green-600 text-green-300"
                  : "bg-red-900/30 border border-red-600 text-red-300"
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3 pt-6">
            {step === 2 && (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 px-4 py-3 cursor-pointer border border-zinc-800 rounded-lg hover:border-zinc-700 transition-colors font-medium"
              >
                Atrás
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className={`flex-1 px-4 py-3 bg-amber-500 cursor-pointer hover:bg-amber-600 text-black rounded-lg font-medium transition-colors ${
                saving ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {saving ? "Guardando..." : step === 1 ? "Siguiente" : "Completar"}
            </button>
          </div>
        </form>

        {/* Footer */}
        <p className="text-center text-xs text-zinc-600 mt-8">
          Estos datos son privados y se usan solo para tu seguridad
        </p>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
