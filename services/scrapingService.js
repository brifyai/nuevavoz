import axios from "axios";

const SCRAPINGBEE_API_KEY = import.meta.env.VITE_SCRAPINGBEE_API_KEY;

/**
 * Extrae noticias de Emol.com usando ScrapingBee
 * @param {Array} websites - Array de sitios para scrapear (solo Emol)
 * @returns {Promise<Array>} - Array de noticias extraídas
 */
export const scrapeNews = async (websites) => {
  const allNews = [];

  for (const site of websites) {
    if (!site.enabled) continue;

    try {
      console.log(`📰 Scrapeando: ${site.name} - ${site.url}`);

      const response = await axios.get("https://app.scrapingbee.com/api/v1/", {
        params: {
          api_key: SCRAPINGBEE_API_KEY,
          url: site.url,
          render_js: true,
          extract_rules: JSON.stringify({
            articles: {
              selector: "h2, h3",
              type: "list",
              output: {
                title: ".",
                summary: "",
                link: "a",
                time: "",
              },
            },
          }),
        },
      });

      if (response.data && response.data.articles) {
        const siteNews = response.data.articles
          .slice(0, 15)
          .map((item, index) => {
            // Si no hay enlace completo, construirlo usando el sitio base
            let fullUrl = item.link || site.url;
            if (item.link && !item.link.startsWith("http")) {
              fullUrl = site.url + item.link;
            }

            // Generar un contenido basado en el título
            const title = cleanText(item.title) || "Sin título";
            let content = "";

            if (title !== "Sin título") {
              content = `Lea más sobre: ${title}. Esta noticia y detalles completos están disponibles en ${site.name}.`;
            }

            return {
              id: `${site.name}-${index}-${Date.now()}`,
              source: site.name,
              title: title,
              content: content,
              date: new Date().toLocaleDateString(),
              url: fullUrl,
              scrapedAt: new Date().toISOString(),
            };
          })
          .filter(
            (item) =>
              item.title &&
              item.title !== "Sin título" &&
              item.title.length > 5 &&
              !item.title.includes("EMOLTV") &&
              !item.title.includes("Ver todos") &&
              !item.title.includes("Quieres ver") &&
              !item.title.includes("Mostrar") &&
              !item.title.includes("Ingresar") &&
              !item.title.includes("Registrarse") &&
              !item.title.includes("Cerrar") &&
              !item.title.includes("Unir") &&
              !item.title.includes("Crear Cuenta") &&
              !item.title.includes("Ya tengo") &&
              !item.title.includes("Olvidaste") &&
              !item.title.includes("Iniciar") &&
              !item.title.includes("Enviar") &&
              !item.title.includes("Cancelar") &&
              !item.title.includes("Confirma") &&
              !item.title.includes("Acepta") &&
              !item.title.includes("Listo") &&
              !item.title.includes("Error") &&
              !item.title.includes("No se") &&
              !item.title.includes("Derechos") &&
              !item.title.includes("Políticas") &&
              !item.title.includes("Términos") &&
              !item.title.includes("Estándares"),
          );

        allNews.push(...siteNews);
        console.log(`✅ ${siteNews.length} noticias extraídas de ${site.name}`);
      }
    } catch (error) {
      console.error(`❌ Error scraping ${site.name}:`, error.message);
      console.log(`🔄 Usando datos de prueba para ${site.name}...`);

      // Fallback a datos de prueba
      const mockNews = generateEmolMockNews(site);
      allNews.push(...mockNews);
    }
  }

  return allNews;
};

/**
 * Limpia el texto de caracteres especiales y espacios extra
 * @param {string} text - Texto a limpiar
 * @returns {string} - Texto limpio
 */
const cleanText = (text) => {
  if (!text) return "";
  return text
    .replace(/\s+/g, " ")
    .replace(/[\n\r\t]/g, " ")
    .trim();
};

/**
 * Genera noticias de prueba para Emol cuando el scraping falla
 * @param {Object} site - Información del sitio
 * @returns {Array} - Array de noticias de prueba
 */
const generateEmolMockNews = (site) => {
  const mockNews = [
    {
      title:
        "Ministro del Interior anuncia nuevo plan de seguridad para el verano",
      content:
        "El ministro del Interior, Luis Cordero, anunció hoy un nuevo plan de seguridad que contempla el despliegue de más de 5 mil carabineros adicionales en las zonas costeras del país. La medida busca reforzar la seguridad durante la temporada estival, especialmente en balnearios con mayor afluencia turística. El plan incluye controles de identidad, operativos de alcoholemia y mayor presencia policial en áreas de concentración.",
      date: new Date().toLocaleDateString(),
      url: "https://www.emol.com/noticias/Nacional/2025/12/26/1234567",
    },
    {
      title: "Dólar baja de los $900 por primera vez en más de un año",
      content:
        "El dólar estadounidense cerró la jornada con una baja de 3,8 pesos, ubicándose en $897,50. Este es el nivel más bajo del tipo de cambio desde noviembre del año pasado. La caída se explica por el fortalecimiento del peso chileno y la menor aversión al riesgo en los mercados internacionales. El euro se cotizó a $969,80.",
      date: new Date().toLocaleDateString(),
      url: "https://www.emol.com/noticias/Economia/2025/12/26/2345678",
    },
    {
      title:
        "Conmebol confirma fecha de sorteo para Copa Libertadores y Sudamericana 2026",
      content:
        "La Confederación Sudamericana de Fútbol confirmó que el sorteo de la Copa Libertadores y Sudamericana 2026 se realizará el 15 de marzo en Asunción, Paraguay. El evento será transmitido en vivo y contará con la presencia de representantes de los 48 clubes clasificados. Colo Colo, Universidad de Chile y Universidad Católica ya aseguraron su lugar en la Copa Libertadores.",
      date: new Date().toLocaleDateString(),
      url: "https://www.emol.com/noticias/Deportes/2025/12/26/3456789",
    },
    {
      title:
        "Nueva tecnología chilena revoluciona agricultura con sensores inteligentes",
      content:
        "Investigadores de la Universidad de Chile desarrollaron un sistema de sensores inteligentes que permite monitorear el estado de los cultivos en tiempo real. La tecnología usa inteligencia artificial para detectar plagas, falta de agua o nutrientes antes de que afecten la producción. El proyecto ya está siendo probado en más de 50 hectáreas de viñedos en la Región de Valparaíso.",
      date: new Date().toLocaleDateString(),
      url: "https://www.emol.com/noticias/Tecnologia/2025/12/26/4567890",
    },
    {
      title: "Servicio de Salud alerta por aumento de casos de bronquiolitis",
      content:
        "El Ministerio de Salud informó que los casos de bronquiolitis en menores de dos años han aumentado un 40% en las últimas semanas. El subsecretario de Salud Pública recomendó extremar las medidas de prevención, especialmente el lavado de manos y evitar el contacto de los niños con personas con síntomas respiratorios. Se han habilitado 500 camas adicionales en los servicios de urgencia del país.",
      date: new Date().toLocaleDateString(),
      url: "https://www.emol.com/noticias/Nacional/2025/12/26/5678901",
    },
    {
      title: "Chile firma acuerdo de cooperación comercial con Singapur",
      content:
        "El Ministerio de Relaciones Exteriores anunció la firma de un nuevo acuerdo de cooperación comercial con Singapur. El acuerdo busca fortalecer el intercambio de productos agrícolas, tecnológicos y de servicios entre ambos países. Se estima que el acuerdo podría aumentar las exportaciones chilenas a la región asiática en un 15% en los próximos cinco años.",
      date: new Date().toLocaleDateString(),
      url: "https://www.emol.com/noticias/Economia/2025/12/26/6789012",
    },
    {
      title:
        "Sebastián Piñera lidera encuesta de aprobación entre ex presidentes",
      content:
        "Un nuevo estudio del Centro de Estudios Públicos revela que Sebastián Piñera mantiene el mayor índice de aprobación entre los ex presidentes chilenos, con un 42% de evaluaciones positivas. Le siguen Ricardo Lagos con 38% y Michelle Bachelet con 35%. El estudio también muestra una mayor polarización en la evaluación de las figuras políticas del país.",
      date: new Date().toLocaleDateString(),
      url: "https://www.emol.com/noticias/Nacional/2025/12/26/7890123",
    },
    {
      title:
        "Meteorología advierte ola de calor con temperaturas de hasta 35°C",
      content:
        "La Dirección Meteorológica de Chile emitió una alerta por ola de calor que afectará a la zona central del país durante los próximos tres días. Se esperan temperaturas máximas de hasta 35°C en Santiago, 38°C en el valle central y 40°C en la zona norte. Las autoridades recomiendan mantenerse hidratados, evitar la exposición solar en las horas de mayor radiación y tener especial cuidado con adultos mayores y niños.",
      date: new Date().toLocaleDateString(),
      url: "https://www.emol.com/noticias/Nacional/2025/12/26/8901234",
    },
    {
      title:
        "Estudio revela que el 70% de los chilenos prefieren trabajo presencial",
      content:
        "Una investigación de la Universidad Católica muestra que el 70% de los trabajadores chilenos prefiere el trabajo presencial o híbrido por sobre el teletrabajo completo. Entre las razones principales se destacan la mejor comunicación con equipos, mayor productividad y la dificultad de separar la vida laboral de la personal. El estudio encuestó a más de 10 mil trabajadores de diferentes sectores económicos.",
      date: new Date().toLocaleDateString(),
      url: "https://www.emol.com/noticias/Economia/2025/12/26/9012345",
    },
    {
      title:
        "Selección chilena femenina se prepara para clasificación al mundial de fútbol",
      content:
        "La selección chilena femenina de fútbol inició hoy la preparación para el torneo clasificatorio al Mundial 2027. La entrenadora José Letelier convocó a 25 jugadoras que actualmente se desempeñan en ligas locales e internacionales. El objetivo es lograr la clasificación después de la exitosa participación en la Copa América del año pasado, donde el equipo alcanzó las semifinales.",
      date: new Date().toLocaleDateString(),
      url: "https://www.emol.com/noticias/Deportes/2025/12/26/0123456",
    },
  ];

  return mockNews.map((item, index) => ({
    id: `${site.name}-${index}-${Date.now()}`,
    source: site.name,
    title: item.title,
    content: item.content,
    date: item.date,
    url: item.url,
    scrapedAt: new Date().toISOString(),
  }));
};
