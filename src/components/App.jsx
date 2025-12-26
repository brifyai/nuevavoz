import React, { useState } from "react";
import NewsScraper from "./NewsScraper";
import NewsSelector from "./NewsSelector";
import TextHumanizer from "./TextHumanizer";
import AudioGenerator from "./AudioGenerator";
import AudioPreview from "./AudioPreview";
import "./App.css";

function App() {
  const [news, setNews] = useState([]);
  const [selectedNews, setSelectedNews] = useState([]);
  const [humanizedTexts, setHumanizedTexts] = useState([]);
  const [audioBlob, setAudioBlob] = useState(null);
  const [step, setStep] = useState(1);

  const handleNewsScraped = (scrapedNews) => {
    setNews(scrapedNews);
    setStep(2);
  };

  const handleNewsSelected = (selected) => {
    setSelectedNews(selected);
    setStep(3);
  };

  const handleTextsHumanized = (texts) => {
    setHumanizedTexts(texts);
    setStep(4);
  };

  const handleAudioGenerated = (blob) => {
    setAudioBlob(blob);
    setStep(5);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>📻 Generador de Noticiarios Automáticos</h1>
        <div className="progress-bar">
          <div className={`step ${step >= 1 ? "active" : ""}`}>1. Scrapear</div>
          <div className={`step ${step >= 2 ? "active" : ""}`}>
            2. Seleccionar
          </div>
          <div className={`step ${step >= 3 ? "active" : ""}`}>
            3. Humanizar
          </div>
          <div className={`step ${step >= 4 ? "active" : ""}`}>
            4. Generar Audio
          </div>
          <div className={`step ${step >= 5 ? "active" : ""}`}>
            5. Previsualizar
          </div>
        </div>
      </header>

      <main className="main-content">
        {step === 1 && <NewsScraper onNewsScraped={handleNewsScraped} />}

        {step === 2 && (
          <NewsSelector
            news={news}
            onSelectionComplete={handleNewsSelected}
            onBack={() => setStep(1)}
          />
        )}

        {step === 3 && (
          <TextHumanizer
            selectedNews={selectedNews}
            onHumanizationComplete={handleTextsHumanized}
            onBack={() => setStep(2)}
          />
        )}

        {step === 4 && (
          <AudioGenerator
            humanizedTexts={humanizedTexts}
            onAudioGenerated={handleAudioGenerated}
            onBack={() => setStep(3)}
          />
        )}

        {step === 5 && (
          <AudioPreview audioBlob={audioBlob} onBack={() => setStep(4)} />
        )}
      </main>
    </div>
  );
}

export default App;
