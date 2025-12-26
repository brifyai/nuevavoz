import React, { useState, useEffect } from "react";
import {
  generateAudioWithGeminiTTS,
  getAvailableVoices,
} from "../../services/ttsService";
import { FiVolume2, FiChevronLeft, FiDownload, FiPlay, FiSettings } from "react-icons/fi";
import { PulseLoader } from "react-spinners";
import Select from "react-select";

const AudioGenerator = ({ humanizedTexts, onAudioGenerated, onBack }) => {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentGenerating, setCurrentGenerating] = useState("");
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioBlob, setAudioBlob] = useState(null);

  // Estados para configuración de voz
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [speakingRate, setSpeakingRate] = useState(0.9);
  const [pitch, setPitch] = useState(0.0);
  const [loadingVoices, setLoadingVoices] = useState(true);

  useEffect(() => {
    const loadVoices = async () => {
      setLoadingVoices(true);
      const availableVoices = await getAvailableVoices();
      
      const formattedVoices = availableVoices.map((voice) => ({
        value: voice.name,
        label: `${voice.name} (${voice.ssmlGender}) - ${voice.languageCodes[0]}`,
        voice: voice
      }));
      
      setVoices(formattedVoices);
      
      // Seleccionar por defecto es-US-Neural2-A si existe, sino el primero
      const defaultVoice = formattedVoices.find(v => v.value === "es-US-Neural2-A") || formattedVoices[0];
      if (defaultVoice) {
        setSelectedVoice(defaultVoice);
      }
      
      setLoadingVoices(false);
    };

    loadVoices();
  }, []);

  const generateAudio = async () => {
    setLoading(true);
    setProgress(0);

    try {
      // Función auxiliar para escapar caracteres XML para SSML
      const escapeXml = (unsafe) => {
        return unsafe.replace(/[<>&'"]/g, function (c) {
          switch (c) {
            case '<': return '&lt;';
            case '>': return '&gt;';
            case '&': return '&amp;';
            case '\'': return '&apos;';
            case '"': return '&quot;';
            default: return c;
          }
        });
      };

      // Construir SSML para control preciso de pausas y ritmo
      const fullScript = `
<speak>
  ${humanizedTexts.map(item => `
    <p>
      ${escapeXml(item.humanizedText)}
    </p>
    <break time="1500ms"/>
  `).join('')}
</speak>`;

      setCurrentGenerating("Generando audio con Google TTS (SSML)...");

      // Generar audio con Google TTS usando opciones personalizadas
      const audioData = await generateAudioWithGeminiTTS(fullScript, {
        voiceName: selectedVoice ? selectedVoice.value : "es-US-Neural2-A",
        speakingRate: parseFloat(speakingRate),
        pitch: parseFloat(pitch),
      });

      // Crear URL para el audio
      const blob = new Blob([audioData], { type: "audio/mpeg" });
      const url = URL.createObjectURL(blob);

      setAudioBlob(blob);
      setAudioUrl(url);
      setLoading(false);
      setProgress(100);
    } catch (error) {
      console.error("Error generando audio:", error);
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (audioBlob) {
      onAudioGenerated(audioBlob);
    }
  };

  return (
    <div className="audio-generator-container">
      <div className="audio-header">
        <FiVolume2 size={32} />
        <h2>Generar Audio</h2>
        <p>Gemini TTS Pro convertirá el texto en audio natural</p>
      </div>

      <div className="audio-script-preview">
        {/* Panel de Configuración de Voz */}
        <div className="voice-config-panel" style={{ marginBottom: "20px", padding: "15px", background: "#f0f4f8", borderRadius: "8px" }}>
          <div style={{ display: "flex", alignItems: "center", marginBottom: "15px", gap: "10px" }}>
            <FiSettings color="#4a5568" />
            <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Configuración de Voz</h3>
          </div>
          
          <div className="config-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
            <div className="config-item">
              <label style={{ display: "block", marginBottom: "5px", fontSize: "0.9rem", fontWeight: "600" }}>Seleccionar Voz:</label>
              <Select
                options={voices}
                value={selectedVoice}
                onChange={setSelectedVoice}
                isLoading={loadingVoices}
                placeholder="Seleccione una voz..."
                isDisabled={loading || loadingVoices}
              />
            </div>

            <div className="config-sliders" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div className="slider-item">
                <label style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
                  <span>Velocidad: {speakingRate}x</span>
                  <span style={{ fontSize: "0.8rem", color: "#718096" }}>(0.25 - 4.0)</span>
                </label>
                <input
                  type="range"
                  min="0.25"
                  max="4.0"
                  step="0.05"
                  value={speakingRate}
                  onChange={(e) => setSpeakingRate(e.target.value)}
                  disabled={loading}
                  style={{ width: "100%" }}
                />
              </div>

              <div className="slider-item">
                <label style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
                  <span>Tono: {pitch}</span>
                  <span style={{ fontSize: "0.8rem", color: "#718096" }}>(-20.0 - 20.0)</span>
                </label>
                <input
                  type="range"
                  min="-20.0"
                  max="20.0"
                  step="0.1"
                  value={pitch}
                  onChange={(e) => setPitch(e.target.value)}
                  disabled={loading}
                  style={{ width: "100%" }}
                />
              </div>
            </div>
          </div>
        </div>

        <h3>Script del Noticiario:</h3>
        <div className="script-content">
          {humanizedTexts.slice(0, 2).map((item, index) => (
            <div key={index} className="script-item">
              <h4>
                Noticia {index + 1}: {item.title.substring(0, 50)}...
              </h4>
              <p>{item.humanizedText.substring(0, 300)}...</p>
            </div>
          ))}
          {humanizedTexts.length > 2 && (
            <div className="script-more">
              ...y {humanizedTexts.length - 2} noticias más
            </div>
          )}
        </div>

        <div className="script-stats">
          <div className="stat">
            <span className="stat-label">Total de palabras:</span>
            <span className="stat-value">
              {humanizedTexts.reduce((acc, item) => {
                return acc + item.humanizedText.split(" ").length;
              }, 0)}
            </span>
          </div>
          <div className="stat">
            <span className="stat-label">Duración estimada:</span>
            <span className="stat-value">
              {Math.round(
                humanizedTexts.reduce((acc, item) => {
                  return acc + item.humanizedText.length / 1400; // 1400 caracteres ≈ 1 minuto
                }, 0),
              )}{" "}
              minutos
            </span>
          </div>
        </div>
      </div>

      <div className="audio-controls">
        <button
          onClick={generateAudio}
          disabled={loading}
          className="generate-button"
          style={{ width: audioUrl ? "100%" : "auto", marginBottom: audioUrl ? "20px" : "0" }}
        >
          {loading ? (
            <>
              <PulseLoader size={10} color="#fff" />
              <span>{audioUrl ? "Regenerando Audio..." : "Generando Audio..."}</span>
            </>
          ) : (
            <>
              <FiVolume2 />
              <span>{audioUrl ? "Regenerar Audio con Nuevos Ajustes" : "Generar Audio con Gemini TTS"}</span>
            </>
          )}
        </button>

        {audioUrl && (
          <div className="audio-preview-section">
            <h3>Audio Generado:</h3>
            <div className="audio-player">
              <audio controls src={audioUrl} className="audio-element">
                Tu navegador no soporta el elemento de audio.
              </audio>

              <div className="audio-actions">
                <a
                  href={audioUrl}
                  download="noticiario.mp3"
                  className="download-button"
                >
                  <FiDownload />
                  <span>Descargar MP3</span>
                </a>
              </div>
            </div>
          </div>
        )}

        {loading && (
          <div className="generating-progress">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="progress-text">{currentGenerating}</div>
          </div>
        )}
      </div>

      <div className="audio-footer-controls">
        <button onClick={onBack} className="back-button">
          <FiChevronLeft />
          <span>Volver</span>
        </button>

        {audioUrl && (
          <button onClick={handleContinue} className="continue-button">
            <span>Previsualizar y Finalizar</span>
            <FiPlay />
          </button>
        )}
      </div>
    </div>
  );
};

export default AudioGenerator;
