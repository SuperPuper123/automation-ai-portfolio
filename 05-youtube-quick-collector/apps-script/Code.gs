const CONFIG = {
  INPUT_SHEET: "Добавление",
  BASE_SHEET: "База",
  OEMBED_ENDPOINT: "https://www.youtube.com/oembed",
  IMAGE_MODE: 2
};

const PRIORITY_LABELS = {
  HIGH: "🔥 Высокий",
  MEDIUM: "⚡ Средний",
  LOW: "💤 Потом"
};

/**
 * Массовое добавление видео из листа ввода (столбцы A:D — URL, Темы, Время, Приоритет).
 */
function addMultipleVideos() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const inputSheet = ss.getSheetByName(CONFIG.INPUT_SHEET);
  const baseSheet = ss.getSheetByName(CONFIG.BASE_SHEET);

  if (!inputSheet || !baseSheet) {
    SpreadsheetApp.getUi().alert("Не найдены листы конфигурации. Проверьте имена листов.");
    return;
  }

  const lastRow = inputSheet.getLastRow();
  if (lastRow < 2) {
    SpreadsheetApp.getUi().alert("Нет данных для добавления. Заполните строки начиная со второй.");
    return;
  }

  const rows = inputSheet.getRange(2, 1, lastRow - 1, 4).getValues();
  let addedCount = 0;

  for (let i = 0; i < rows.length; i++) {
    const url = String(rows[i][0] || "").trim();
    const tags = String(rows[i][1] || "").trim();
    const duration = rows[i][2];
    const priority = normalizePriority(rows[i][3]);

    if (!url) continue;

    try {
      const videoId = extractYouTubeId(url);
      if (!videoId) continue;

      const videoTitle = fetchYouTubeTitle(url);
      const imageFormula = buildThumbnailFormula(videoId);

      baseSheet.appendRow([videoTitle, tags, duration, videoId, url, imageFormula, priority]);
      addedCount++;
    } catch (err) {
      console.log(`Ошибка в строке ${i + 2}: ${err.message}`);
    }
  }

  if (addedCount > 0) {
    inputSheet.getRange(2, 1, lastRow - 1, 4).clearContent();
    ss.toast(`Успешно добавлено видео: ${addedCount}`, "Готово", 5);
  } else {
    SpreadsheetApp.getUi().alert("Ни одно видео не было добавлено. Проверьте ссылки.");
  }
}

/**
 * Приём данных от расширения браузера (POST JSON).
 */
function doPost(e) {
  try {
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const params = JSON.parse(rawBody);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const baseSheet = ss.getSheetByName(CONFIG.BASE_SHEET);
    if (!baseSheet) {
      return jsonResponse({ status: "error", message: "Target sheet not found" });
    }

    const url = String(params.url || "").trim();
    const tags = String(params.tags || "").trim();
    const duration = params.duration || 0;
    const priority = normalizePriority(params.priority);

    const videoId = extractYouTubeId(url);
    const videoTitle = url ? fetchYouTubeTitle(url) : "Без названия";
    const imageFormula = videoId ? buildThumbnailFormula(videoId) : "";

    baseSheet.appendRow([videoTitle, tags, duration, videoId, url, imageFormula, priority]);

    return jsonResponse({ status: "success", title: videoTitle });
  } catch (err) {
    return jsonResponse({ status: "error", message: err.message });
  }
}

function doGet() {
  return jsonResponse({ status: "running" });
}

function normalizePriority(rawPriority) {
  const value = String(rawPriority || "").trim();
  if (value.includes("Высокий") || value.includes("🔥")) return PRIORITY_LABELS.HIGH;
  if (value.includes("Потом") || value.includes("💤")) return PRIORITY_LABELS.LOW;
  return PRIORITY_LABELS.MEDIUM;
}

function extractYouTubeId(url) {
  const match = url.match(
    /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match && match[1] ? match[1] : "";
}

function fetchYouTubeTitle(url) {
  const endpoint = `${CONFIG.OEMBED_ENDPOINT}?url=${encodeURIComponent(url)}&format=json`;
  const response = UrlFetchApp.fetch(endpoint, { muteHttpExceptions: true });
  if (response.getResponseCode() !== 200) return "Без названия";

  const parsed = JSON.parse(response.getContentText());
  const rawTitle = parsed && parsed.title ? String(parsed.title) : "Без названия";
  return rawTitle
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

function buildThumbnailFormula(videoId) {
  // Точка с запятой актуальна для русской локали Google Таблиц
  return `=IMAGE("https://img.youtube.com/vi/${videoId}/mqdefault.jpg"; ${CONFIG.IMAGE_MODE})`;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
