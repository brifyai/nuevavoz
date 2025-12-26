import React, { useState } from "react";
import { scrapeNews } from "../../services/scrapingService";
import { FiGlobe, FiRefreshCw, FiChevronRight } from "react-icons/fi";
import ClipLoader from "react-spinners/ClipLoader";

const NewsScraper = ({ onNewsScraped }) => {
  const [websites, setWebsites] = useState([
    { url: "https://www.emol.com/", enabled: true, name: "EMOL" },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleScrape = async () => {
    setLoading(true);
    setError(null);

    try {
      const enabledSites = websites.filter((site) => site.enabled);
      const scrapedNews = await scrapeNews(enabledSites);
      onNewsScraped(scrapedNews);
    } catch (err) {
      setError("Error al scrapear noticias: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleWebsite = (index) => {
    const updated = [...websites];
    updated[index].enabled = !updated[index].enabled;
    setWebsites(updated);
  };

  return (
    <div className="scraper-container">
      <div className="scraper-header">
        <FiGlobe size={32} />
        <h2>Scrapear Noticias</h2>
        <p>Selecciona los sitios de noticias para scrapear</p>
      </div>

      <div className="websites-list">
        {websites.map((site, index) => (
          <div key={index} className="website-item">
            <label className="website-checkbox">
              <input
                type="checkbox"
                checked={site.enabled}
                onChange={() => toggleWebsite(index)}
              />
              <span className="checkmark"></span>
              <FiGlobe className="website-icon" />
              <div className="website-info">
                <span className="website-name">{site.name}</span>
                <span className="website-url">{site.url}</span>
              </div>
            </label>
          </div>
        ))}
      </div>

      <div className="scraper-controls">
        <button
          onClick={handleScrape}
          disabled={loading || !websites.some((site) => site.enabled)}
          className="scrape-button"
        >
          {loading ? (
            <>
              <ClipLoader size={20} color="#fff" />
              <span>Scrapeando...</span>
            </>
          ) : (
            <>
              <FiRefreshCw />
              <span>Iniciar Scraping</span>
              <FiChevronRight />
            </>
          )}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="scraper-info">
        <h4>📝 Información:</h4>
        <ul>
          <li>Se usarán los selectores predefinidos para cada sitio</li>
          <li>Se extraerán titulares y contenido principal</li>
          <li>El proceso puede tomar algunos segundos</li>
          <li>Se mostrarán las primeras 15 noticias por sitio</li>
        </ul>
      </div>
    </div>
  );
};

export default NewsScraper;
