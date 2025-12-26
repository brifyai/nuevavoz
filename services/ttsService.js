import axios from "axios";

const GOOGLE_CLOUD_TTS_API_KEY = import.meta.env.VITE_GOOGLE_CLOUD_TTS_API_KEY;
const GOOGLE_CLOUD_TTS_URL =
  "https://texttospeech.googleapis.com/v1/text:synthesize";
const GOOGLE_CLOUD_VOICES_URL =
  "https://texttospeech.googleapis.com/v1/voices";

/**
 * Obtiene la lista de voces disponibles curadas para la aplicación
 * Se seleccionan 3 voces masculinas y 3 femeninas de alta calidad (Neural2)
 * @returns {Promise<Array>} - Lista de voces
 */
export const getAvailableVoices = async () => {
  // Retornamos una lista curada de voces Neural2 (Latinoamericanas)
  // que suenan naturales y sirven para simular acento chileno/neutro
  return [
    {
      name: "es-US-Neural2-A",
      languageCodes: ["es-US"],
      ssmlGender: "FEMALE",
      displayName: "Mujer 1 (Suave)",
    },
    {
      name: "es-US-Neural2-B",
      languageCodes: ["es-US"],
      ssmlGender: "MALE",
      displayName: "Hombre 1 (Profunda)",
    },
    {
      name: "es-US-Neural2-C",
      languageCodes: ["es-US"],
      ssmlGender: "MALE",
      displayName: "Hombre 2 (Clara)",
    },
    {
      name: "es-US-Neural2-D",
      languageCodes: ["es-US"],
      ssmlGender: "MALE",
      displayName: "Hombre 3 (Noticiosa)", // Si existe, si no fallback a otra
    },
    {
      name: "es-US-Neural2-E",
      languageCodes: ["es-US"],
      ssmlGender: "FEMALE",
      displayName: "Mujer 2 (Dinámica)",
    },
    {
      name: "es-US-Neural2-F",
      languageCodes: ["es-US"],
      ssmlGender: "FEMALE",
      displayName: "Mujer 3 (Calmada)",
    },
  ];
};

/**
 * Genera audio usando Google Cloud Text-to-Speech API
 * @param {string} text - El texto a convertir a audio
 * @param {Object} options - Opciones de configuración (voiceName, speakingRate, pitch)
 * @returns {Promise<ArrayBuffer>} - Los datos de audio en formato MP3
 */
export const generateAudioWithGeminiTTS = async (
  text,
  options = {
    voiceName: "es-US-Neural2-A",
    speakingRate: 0.9,
    pitch: 0.0,
  },
) => {
  console.log("🎤 Iniciando generación de audio con Google Cloud TTS...");
  console.log("⚙️ Opciones:", options);
  console.log("📝 Longitud del texto:", text.length, "caracteres");
  console.log(
    "🔑 API Key configurada:",
    GOOGLE_CLOUD_TTS_API_KEY ? "✅ Sí" : "❌ No",
  );

  try {
    // Validar que tenemos una API key
    if (!GOOGLE_CLOUD_TTS_API_KEY) {
      throw new Error(
        "VITE_GOOGLE_CLOUD_TTS_API_KEY no está configurada en el archivo .env",
      );
    }

    // Validar que el texto no esté vacío
    if (!text || text.trim().length === 0) {
      throw new Error("El texto está vacío");
    }

    // Preparar el texto para síntesis de voz
    // Google Cloud TTS tiene límite de 5000 caracteres por request
    // Detectar si es SSML
    const isSSML = text.trim().startsWith("<speak>");
    const synthesisText = text; // No truncamos ciegamente si es SSML para no romper tags

    console.log(
      `📝 ${isSSML ? "SSML" : "Texto"} a sintetizar (primeros 100 caracteres):`,
      synthesisText.substring(0, 100) + "...",
    );

    // Configuración de la solicitud a Google Cloud TTS
    // Extraer código de idioma del nombre de la voz (ej: es-US-Neural2-A -> es-US)
    const languageCode = options.voiceName
      ? options.voiceName.split("-").slice(0, 2).join("-")
      : "es-US";

    const requestBody = {
      input: isSSML 
        ? { ssml: synthesisText } 
        : { text: synthesisText },
      voice: {
        languageCode: languageCode,
        name: options.voiceName || "es-US-Neural2-A",
      },
      audioConfig: {
        audioEncoding: "MP3",
        speakingRate: options.speakingRate || 0.9,
        pitch: options.pitch || 0.0,
      },
    };

    console.log("📡 Enviando solicitud a Google Cloud Text-to-Speech...");
    console.log("📦 Request body:", JSON.stringify(requestBody, null, 2));

    const response = await axios.post(
      `${GOOGLE_CLOUD_TTS_URL}?key=${GOOGLE_CLOUD_TTS_API_KEY}`,
      requestBody,
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    // Validar la respuesta
    if (!response.data || !response.data.audioContent) {
      throw new Error("La API de Google Cloud TTS no devolvió datos de audio");
    }

    console.log("✅ Respuesta recibida de Google Cloud TTS");

    // Decodificar Base64 a ArrayBuffer
    const audioContent = response.data.audioContent;
    const binaryString = window.atob(audioContent);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const audioBuffer = bytes.buffer;

    console.log(
      "✅ Audio decodificado exitosamente. Tamaño:",
      audioBuffer.byteLength,
      "bytes",
    );

    return audioBuffer;
  } catch (error) {
    console.error("❌ Error con Google Cloud Text-to-Speech API:");
    console.error("   Mensaje:", error.message);

    if (error.response) {
      console.error("   Status:", error.response.status);
      console.error("   Response:", error.response.data);

      if (error.response.status === 403) {
        console.error("\n❌ ERROR 403: Acceso denegado");
        console.error("Posibles causas:");
        console.error("  1. La API Cloud Text-to-Speech no está habilitada");
        console.error("  2. La API key no tiene permisos para esta API");
        console.error("  3. Las cuotas de la API se han excedido");
        console.error("\n📝 Verifica en:");
        console.error(
          "  https://console.cloud.google.com/apis/api/texttospeech.googleapis.com/overview",
        );
        console.error("  Proyecto: telegram-api-464919");
      } else if (error.response.status === 400) {
        console.error("\n❌ ERROR 400: Solicitud incorrecta");
        console.error("Posibles causas:");
        console.error("  1. Código de idioma o voz no válidos");
        console.error("  2. Parámetros inválidos");
      }
    } else if (error.code === "ERR_NETWORK") {
      console.error("❌ Error de red. Verifica tu conexión a internet.");
    }

    throw error;
  }
};

/**
 * Genera audio para múltiples segmentos de texto
 * @param {string[]} textSegments - Array de segmentos de texto
 * @returns {Promise<ArrayBuffer>} - Datos de audio del primer segmento
 */
export const generateAudioForSegments = async (textSegments) => {
  try {
    console.log(
      `📝 Generando audio para ${textSegments.length} segmentos de texto...`,
    );

    const audioSegments = [];

    for (let i = 0; i < textSegments.length; i++) {
      console.log(`🎯 Procesando segmento ${i + 1}/${textSegments.length}...`);
      const audioData = await generateAudioWithGeminiTTS(textSegments[i]);
      audioSegments.push(audioData);
    }

    console.log(`✅ ${audioSegments.length} segmentos generados exitosamente`);

    // Por ahora, retornamos el primer segmento
    console.log(
      "📢 Nota: Se retorna el primer segmento. Para concatenar múltiples segmentos, se requiere una librería adicional.",
    );
    return audioSegments[0];
  } catch (error) {
    console.error("❌ Error generando audio para segmentos:", error);
    throw error;
  }
};
