import React, { useState } from "react";
import Select from "react-select";
import { FiCheck, FiChevronLeft, FiChevronRight } from "react-icons/fi";

const NewsSelector = ({ news, onSelectionComplete, onBack }) => {
  const [selectedCount, setSelectedCount] = useState(10);
  const [selectedNews, setSelectedNews] = useState([]);

  const options = [
    { value: 5, label: "5 noticias" },
    { value: 10, label: "10 noticias" },
    { value: 12, label: "12 noticias" },
    { value: 15, label: "15 noticias" },
    { value: 20, label: "20 noticias" },
  ];

  const handleNewsToggle = (newsItem) => {
    const isSelected = selectedNews.some((item) => item.id === newsItem.id);

    if (isSelected) {
      setSelectedNews(selectedNews.filter((item) => item.id !== newsItem.id));
    } else {
      if (selectedNews.length < selectedCount) {
        setSelectedNews([...selectedNews, newsItem]);
      }
    }
  };

  const handleSubmit = () => {
    onSelectionComplete(selectedNews);
  };

  return (
    <div className="selector-container">
      <div className="selector-header">
        <h2>Seleccionar Noticias</h2>
        <p>Selecciona las noticias para el noticiario</p>
      </div>

      <div className="controls-row">
        <div className="count-selector">
          <label>Número de noticias:</label>
          <Select
            options={options}
            value={options.find((opt) => opt.value === selectedCount)}
            onChange={(opt) => setSelectedCount(opt.value)}
            className="select-input"
          />
        </div>

        <div className="selection-counter">
          <span className="counter-badge">
            {selectedNews.length} / {selectedCount} seleccionadas
          </span>
        </div>
      </div>

      <div className="news-grid">
        {news.map((item, index) => {
          const isSelected = selectedNews.some(
            (selected) => selected.id === item.id,
          );
          const isDisabled =
            !isSelected && selectedNews.length >= selectedCount;

          return (
            <div
              key={item.id || index}
              className={`news-card ${isSelected ? "selected" : ""} ${isDisabled ? "disabled" : ""}`}
              onClick={() => !isDisabled && handleNewsToggle(item)}
            >
              <div className="news-card-header">
                <div className="news-source">
                  <span className="source-badge">{item.source}</span>
                </div>
                <div className="news-checkbox">
                  {isSelected && <FiCheck className="check-icon" />}
                </div>
              </div>

              <div className="news-content">
                <h3 className="news-title">{item.title}</h3>
                <p className="news-excerpt">
                  {item.content.substring(0, 150)}...
                </p>
                <div className="news-meta">
                  <span className="news-date">{item.date}</span>
                  <span className="news-length">
                    {Math.ceil(item.content.length / 100)} segundos aprox.
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="selector-controls">
        <button onClick={onBack} className="back-button">
          <FiChevronLeft />
          <span>Volver</span>
        </button>

        <button
          onClick={handleSubmit}
          disabled={
            selectedNews.length === 0 || selectedNews.length !== selectedCount
          }
          className="continue-button"
        >
          <span>Continuar</span>
          <FiChevronRight />
        </button>
      </div>
    </div>
  );
};

export default NewsSelector;
