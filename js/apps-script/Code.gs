
function doPost(e) {
  const props = PropertiesService.getScriptProperties();
  const TOKEN = props.getProperty("BOT_TOKEN");
  const CHAT_ID = props.getProperty("CHAT_ID");
  const SECRET = props.getProperty("SECRET_KEY");

  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return output({ ok: false, error: "bad request" });
  }

  // looking for secret key
  if (data.key !== SECRET) {
    return output({ ok: false, error: "denied" });
  }

  // looking for text
  if (!data.text || typeof data.text !== "string" || data.text.length > 1000) {
    return output({ ok: false, error: "invalid text" });
  }

  // Rate limit max 10  /1mi
  const cache = CacheService.getScriptCache();
  const count = Number(cache.get("count") || 0);
  if (count >= 10) {
    return output({ ok: false, error: "too many requests" });
  }
  cache.put("count", String(count + 1), 60);

  // sent to Telegram
  const res = UrlFetchApp.fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify({ chat_id: CHAT_ID, text: data.text }),
    muteHttpExceptions: true
  });

  return ContentService.createTextOutput(res.getContentText())
    .setMimeType(ContentService.MimeType.JSON);
}

function output(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}