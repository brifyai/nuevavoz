import axios from "axios";

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
// Endpoint correcto para la API de Gemini
const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

export const humanizeTextWithGemini = async (newsItem) => {
  const prompt = `Actúa como un narrador de noticias de radio chilena, con un estilo cercano y conversacional. Tu objetivo NO es leer un comunicado, sino CONTAR UNA HISTORIA a tus oyentes.

  Texto original:
  Título: ${newsItem.title}
  Contenido: ${newsItem.content.substring(0, 2000)}

  Instrucciones de Narrativa Radial (Crucial para TTS):
  1. ESTRUCTURA NARRATIVA: Transforma la noticia en un relato breve. Empieza con un "gancho" que invite a escuchar, desarrolla el "conflicto" o evento principal, y cierra con una conclusión o dato útil.
  2. ESTILO ORAL: Escribe exactamente como habla una persona. Usa frases activas ("El alcalde inauguró..." en vez de "Fue inaugurado por...").
  3. OPTIMIZACIÓN TTS (Voz Artificial):
     - Escribe los números importantes en letras (ej: "dos mil quinientos" en vez de "2500") para asegurar una lectura fluida.
     - Expande siglas (ej: di "La O-N-U" o "Naciones Unidas" en vez de solo "ONU" si puede sonar mal).
     - Usa comas y puntos para marcar el RITMO de la respiración. Frases cortas para impacto, frases medias para explicar.
  4. LOCALIZACIÓN: Usa un tono chileno estándar y cordial (palabras como "comuna", "vecinos", "Carabineros"), pero mantén un registro educado.
  5. CONECTORES: Usa conectores de continuidad ("Y fíjense que...", "Además les contamos que...", "Por otra parte,") para que no parezcan oraciones sueltas.
  6. EVITA: Listas con viñetas, paréntesis, o frases encajonadas que rompen la fluidez de la voz sintética.

  Texto narrativo listo para locución:`;

  try {
    const response = await axios.post(
      `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 2000,
        },
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    // Verificar que la respuesta sea válida
    if (
      !response.data ||
      !response.data.candidates ||
      !response.data.candidates[0]
    ) {
      throw new Error("Respuesta inválida de Gemini API");
    }

    const humanizedText = response.data.candidates[0].content.parts[0].text;

    if (!humanizedText) {
      throw new Error("No se recibió texto humanizado de Gemini API");
    }

    return humanizedText;
  } catch (error) {
    console.error("Error con Gemini API:", error);

    if (error.response) {
      console.error("Status:", error.response.status);
      console.error("Response data:", error.response.data);

      if (error.response.status === 404) {
        console.error(
          "❌ Endpoint no encontrado. Verifica que la API key sea válida",
        );
      } else if (error.response.status === 403) {
        console.error(
          "❌ Acceso denegado. Verifica los permisos de la API key",
        );
      } else if (error.response.status === 429) {
        console.error("❌ Cuota excedida. Has alcanzado el límite de requests");
      }
    }

    throw error;
  }
};
