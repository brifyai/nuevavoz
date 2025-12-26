import React from "react";
import { FiDownload, FiChevronLeft, FiCheck } from "react-icons/fi";
import { saveAs } from "file-saver";

const AudioPreview = ({ audioBlob, onBack }) => {
  const audioUrl = audioBlob ? URL.createObjectURL(audioBlob) : null;

  const handleDownload = () => {
    if (audioBlob) {
      saveAs(
        audioBlob,
        `noticiario-${new Date().toISOString().split("T")[0]}.mp3`,
      );
    }
  };

  return (
    <div className="preview-container">
      <div className="preview-header">
        <div className="success-icon">
          <FiCheck size={48} />
        </div>
        <h2>✅ Noticiario Generado con Éxito</h2>
        <p>Tu noticiario está listo para descargar o reproducir</p>
      </div>

      <div className="preview-content">
        <div className="audio-preview">
          <h3>Escucha el resultado final:</h3>
          <div className="audio-player-large">
            <audio controls src={audioUrl} className="audio-preview-element">
              Tu navegador no soporta el elemento de audio.
            </audio>
          </div>

          <div className="audio-info">
            <h4>📊 Información del Audio:</h4>
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Formato:</span>
                <span className="info-value">MP3</span>
              </div>
              <div className="info-item">
                <span className="info-label">Calidad:</span>
                <span className="info-value">Alta (Gemini TTS Pro)</span>
              </div>
              <div className="info-item">
                <span className="info-label">Tamaño:</span>
                <span className="info-value">
                  {(audioBlob.size / (1024 * 1024)).toFixed(2)} MB
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="preview-actions">
          <button onClick={onBack} className="secondary-button">
            <FiChevronLeft />
            <span>Generar Otro Noticiario</span>
          </button>

          <button onClick={handleDownload} className="download-button-large">
            <FiDownload />
            <span>Descargar Noticiario MP3</span>
          </button>
        </div>

        <div className="preview-tips">
          <h4>💡 Consejos:</h4>
          <ul>
            <li>Guarda el archivo en una ubicación segura</li>
            <li>Comparte el noticiario en tus plataformas</li>
            <li>Para mejor calidad, usa auriculares</li>
            <li>Puedes regenerar con diferentes parámetros</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AudioPreview;
