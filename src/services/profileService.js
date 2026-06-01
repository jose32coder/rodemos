/**
 * Servicio de Perfiles de Usuarios
 *
 * Maneja toda la lógica relacionada con perfiles de moteros.
 * Está desacoplado para permitir uso desde componentes, API routes o webhooks.
 */

import supabase from "../lib/supabase";

/**
 * Obtiene el perfil completo de un usuario
 * @param {string} userId - UUID del usuario
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function getUserProfile(userId) {
  try {
    if (!userId) {
      return { success: false, error: "userId es requerido" };
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) {
      return {
        success: false,
        error: error.message || "Error al obtener perfil",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en getUserProfile:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Crea el perfil de un nuevo usuario después del registro
 * @param {string} userId - UUID del usuario (de auth.users)
 * @param {object} profileData - Datos del perfil {full_name, email, blood_type?, etc}
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function createUserProfile(userId, profileData) {
  try {
    if (!userId) {
      return { success: false, error: "userId es requerido" };
    }

    const { data, error } = await supabase
      .from("profiles")
      .insert([
        {
          id: userId,
          full_name: profileData.full_name,
          blood_type: profileData.blood_type || null,
          emergency_contact_name: profileData.emergency_contact_name || null,
          emergency_contact_phone: profileData.emergency_contact_phone || null,
          license_url: profileData.license_url || null,
          bike_document_url: profileData.bike_document_url || null,
          is_global_admin: false,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) {
      return {
        success: false,
        error: error.message || "Error al crear perfil",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en createUserProfile:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Actualiza el perfil de un usuario
 * @param {string} userId - UUID del usuario
 * @param {object} updateData - Datos a actualizar
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function updateUserProfile(userId, updateData) {
  try {
    if (!userId) {
      return { success: false, error: "userId es requerido" };
    }

    const { data, error } = await supabase
      .from("profiles")
      .update(updateData)
      .eq("id", userId)
      .select()
      .single();

    if (error) {
      return {
        success: false,
        error: error.message || "Error al actualizar perfil",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en updateUserProfile:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Sube la URL de la licencia de un usuario
 * @param {string} userId - UUID del usuario
 * @param {string} licenseUrl - URL de la licencia en Cloudinary
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function updateLicenseUrl(userId, licenseUrl) {
  return updateUserProfile(userId, { license_url: licenseUrl });
}

/**
 * Sube la URL del documento de la moto
 * @param {string} userId - UUID del usuario
 * @param {string} bikeDocumentUrl - URL del documento en Cloudinary
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function updateBikeDocumentUrl(userId, bikeDocumentUrl) {
  return updateUserProfile(userId, { bike_document_url: bikeDocumentUrl });
}

/**
 * Actualiza información de emergencia del usuario
 * @param {string} userId - UUID del usuario
 * @param {object} emergencyData - {emergency_contact_name, emergency_contact_phone, blood_type}
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function updateEmergencyInfo(userId, emergencyData) {
  return updateUserProfile(userId, {
    emergency_contact_name: emergencyData.emergency_contact_name,
    emergency_contact_phone: emergencyData.emergency_contact_phone,
    blood_type: emergencyData.blood_type,
  });
}

/**
 * Obtiene todos los usuarios (solo para administradores)
 * @param {number} limit - Límite de resultados (default 50)
 * @returns {Promise<{success: boolean, data?: array, error?: string}>}
 */
export async function getAllProfiles(limit = 50) {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .limit(limit);

    if (error) {
      return {
        success: false,
        error: error.message || "Error al obtener perfiles",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error en getAllProfiles:", error);
    return { success: false, error: "Error inesperado" };
  }
}

/**
 * Valida si el perfil está completo (tiene todos los datos críticos)
 * Datos críticos: tipo de sangre, contacto de emergencia, información de emergencia
 * @param {string} userId - UUID del usuario
 * @returns {Promise<{isComplete: boolean, missingFields: array, profile?: object}>}
 */
export async function isProfileComplete(userId) {
  try {
    if (!userId) {
      return { isComplete: false, missingFields: ["userId"] };
    }

    const result = await getUserProfile(userId);
    if (!result.success) {
      return { isComplete: false, missingFields: ["profile_not_found"] };
    }

    const profile = result.data;
    const missingFields = [];

    // Campos obligatorios del ONBOARDING (lo que se pide en la primera pantalla)
    // Nota: bike_document_url se carga después en Cloudinary, no es crítico para onboarding
    if (!profile.blood_type) missingFields.push("blood_type");
    if (!profile.emergency_contact_name)
      missingFields.push("emergency_contact_name");
    if (!profile.emergency_contact_phone)
      missingFields.push("emergency_contact_phone");

    return {
      isComplete: missingFields.length === 0,
      missingFields,
      profile,
    };
  } catch (error) {
    console.error("Error en isProfileComplete:", error);
    return { isComplete: false, missingFields: ["error"] };
  }
}

export default {
  getUserProfile,
  createUserProfile,
  updateUserProfile,
  updateLicenseUrl,
  updateBikeDocumentUrl,
  updateEmergencyInfo,
  getAllProfiles,
  isProfileComplete,
};
