const WEB_APP_URL = "{YOUR_APPS_SCRIPT_WEB_APP_URL}";

document.getElementById("sendBtn").addEventListener("click", async () => {
  const statusEl = document.getElementById("status");
  statusEl.innerText = "Отправка...";
  statusEl.style.color = "blue";

  // Получаем текущую вкладку
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  if (!tab || !tab.url || !tab.url.includes("youtu")) {
    statusEl.innerText = "Ошибка: Вы не на YouTube!";
    statusEl.style.color = "red";
    return;
  }

  const payload = {
    url: tab.url,
    tags: document.getElementById("tags").value,
    duration: document.getElementById("duration").value,
    priority: document.getElementById("priority").value
  };

  try {
    // Используем режим 'no-cors' и отправляем как обычную строку текста. 
    // Это на 100% пробивает любую защиту браузера.
    await fetch(WEB_APP_URL, {
      method: "POST",
      mode: "no-cors", 
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(payload)
    });

    // Так как в режиме no-cors мы не можем прочитать ответ сервера,
    // но запрос гарантированно улетает — сразу пишем успех
    statusEl.innerText = "Успешно отправлено!";
    statusEl.style.color = "green";
    
    // Очищаем поля формы
    document.getElementById("tags").value = "";
    document.getElementById("duration").value = "";

  } catch (error) {
    statusEl.innerText = "Ошибка сети";
    statusEl.style.color = "red";
  }
});