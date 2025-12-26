import React, { useState, useEffect } from "react";
import { humanizeTextWithGemini } from "../../services/geminiService";
import { FiEdit, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { PulseLoader } from "react-spinners";

const TextHumanizer = ({ selectedNews, onHumanizationComplete, onBack }) => {
  const [humanizedTexts, setHumanizedTexts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentHumanizing, setCurrentHumanizing] = useState("");

  const humanizeNews = async () => {
    setLoading(true);
    setProgress(0);
    const results = [];

    for (let i = 0; i < selectedNews.length; i++) {
      const newsItem = selectedNews[i];
      setCurrentHumanizing(`Procesando: ${newsItem.title.substring(0, 50)}...`);

      try {
        const humanizedText = await humanizeTextWithGemini(newsItem);
        results.push({
          ...newsItem,
          humanizedText,
          originalLength: newsItem.content.length,
          humanizedLength: humanizedText.length,
        });
      } catch (error) {
        console.error(`Error humanizando noticia ${i + 1}:`, error);
        results.push({
          ...newsItem,
          humanizedText: newsItem.content, // Fallback al texto original
          error: true,
        });
      }

      setProgress(((i + 1) / selectedNews.length) * 100);
    }

    setHumanizedTexts(results);
    setLoading(false);
  };

  useEffect(() => {
    if (selectedNews.length > 0) {
      humanizeNews();
    }
  }, [selectedNews]);

  const handleContinue = () => {
    onHumanizationComplete(humanizedTexts);
  };

  return (
    <div className="humanizer-container">
      <div className="humanizer-header">
        <FiEdit size={32} />
        <h2>Humanizar Textos</h2>
        <p>Gemini está transformando las noticias para sonar naturales</p>
      </div>

      {loading ? (
        <div className="loading-section">
          <div className="progress-container">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="progress-text">
              <PulseLoader size={10} color="#3498db" />
              <span>{progress.toFixed(0)}% completado</span>
            </div>
            <div className="current-task">{currentHumanizing}</div>
          </div>

          <div className="humanizing-info">
            <h4>✨ Qué está haciendo Gemini:</h4>
            <ul>
              <li>Eliminando jerga técnica y términos complejos</li>
              <li>Ajustando la estructura para fluidez oral</li>
              <li>Agregando transiciones naturales</li>
              <li>Optimizando para síntesis de voz</li>
              <li>Manteniendo la información clave</li>
            </ul>
          </div>
        </div>
      ) : (
        <>
          <div className="results-section">
            <h3>Resultados de la Humanización:</h3>

            <div className="summary-cards">
              <div className="summary-card">
                <div className="summary-title">Noticias Procesadas</div>
                <div className="summary-value">{humanizedTexts.length}</div>
              </div>

              <div className="summary-card">
                <div className="summary-title">Reducción Media</div>
                <div className="summary-value">
                  {humanizedTexts.length > 0
                    ? `${Math.round(
                        (humanizedTexts.reduce((acc, item) => {
                          if (!item.error) {
                            return (
                              acc +
                              (1 - item.humanizedLength / item.originalLength)
                            );
                          }
                          return acc;
                        }, 0) /
                          humanizedTexts.length) *
                          100,
                      )}%`
                    : "0%"}
                </div>
              </div>

              <div className="summary-card">
                <div className="summary-title">Duración Estimada</div>
                <div className="summary-value">
                  {humanizedTexts.length > 0
                    ? `${Math.round(
                        humanizedTexts.reduce((acc, item) => {
                          return acc + item.humanizedLength / 1400; // 1400 caracteres ≈ 1 minuto
                        }, 0),
                      )} min`
                    : "0 min"}
                </div>
              </div>
            </div>

            <div className="text-previews">
              {humanizedTexts.slice(0, 3).map((item, index) => (
                <div key={index} className="text-preview-card">
                  <div className="preview-header">
                    <h4>{item.title.substring(0, 60)}...</h4>
                    <span
                      className={`status-badge ${item.error ? "error" : "success"}`}
                    >
                      {item.error ? "Falló" : "Listo"}
                    </span>
                  </div>
                  <div className="preview-content">
                    <p>{item.humanizedText.substring(0, 200)}...</p>
                  </div>
                  <div className="preview-stats">
                    <span>Original: {item.originalLength} chars</span>
                    <span>Humanizado: {item.humanizedLength} chars</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="humanizer-controls">
            <button onClick={onBack} className="back-button">
              <FiChevronLeft />
              <span>Volver</span>
            </button>

            <button onClick={handleContinue} className="continue-button">
              <span>Generar Audio</span>
              <FiChevronRight />
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default TextHumanizer;
