/**
 * VidyaHQ Free HTTPS Gmail Relay (Google Apps Script Web App)
 *
 * Why this exists:
 * Render Free Tier blocks outbound SMTP ports (25, 465, 587).
 * Deploying this script under your Gmail account (arifshekh291172@gmail.com)
 * exposes an HTTPS (port 443) endpoint that sends real emails directly via Gmail.
 *
 * Setup (2 minutes, 100% free, no custom domain or App Password needed):
 * 1. Open https://script.google.com signed in as arifshekh291172@gmail.com
 * 2. Click "New project", paste this entire file into Code.gs, and save.
 * 3. Go to Project Settings (gear icon) -> Script Properties -> Add script property:
 *      Property: RELAY_SECRET
 *      Value:    (generate a long random string, e.g. 32+ chars)
 * 4. Click Deploy -> New deployment -> Select type: Web app
 *      - Execute as: Me (arifshekh291172@gmail.com)
 *      - Who has access: Anyone
 * 5. Approve Gmail send permission when prompted.
 * 6. Copy the generated Web App URL (https://script.google.com/macros/s/.../exec)
 * 7. In Render Dashboard -> Environment, add:
 *      GMAIL_RELAY_URL    = <your Web App URL>
 *      GMAIL_RELAY_SECRET = <the exact same RELAY_SECRET value>
 */

function doPost(e) {
  try {
    var payload = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var expectedSecret = PropertiesService.getScriptProperties().getProperty("RELAY_SECRET") || "";

    if (!expectedSecret || !safeEquals(String(payload.secret || ""), expectedSecret)) {
      return jsonResponse({ ok: false, error: "Unauthorized: invalid or missing RELAY_SECRET." });
    }

    if (payload.action === "ping") {
      return jsonResponse({
        ok: true,
        email: Session.getActiveUser().getEmail() || "configured-gmail-account",
        remainingQuota: MailApp.getRemainingDailyQuota(),
      });
    }

    if (payload.action !== "send") {
      return jsonResponse({ ok: false, error: "Unsupported action." });
    }

    var to = String(payload.to || "").trim();
    var subject = String(payload.subject || "").trim();
    var html = String(payload.html || "");
    var text = String(payload.text || "");
    var senderName = String(payload.senderName || "VidyaHQ");

    if (!to || to.indexOf("@") === -1) {
      return jsonResponse({ ok: false, error: "Invalid recipient email address." });
    }
    if (!subject) {
      return jsonResponse({ ok: false, error: "Email subject is required." });
    }

    var options = {
      name: senderName,
      htmlBody: html || undefined,
    };
    if (payload.replyTo) {
      options.replyTo = String(payload.replyTo);
    }
    if (Array.isArray(payload.bcc) && payload.bcc.length > 0) {
      options.bcc = payload.bcc.join(",");
    }

    MailApp.sendEmail(to, subject, text || "View this message in an HTML-capable email client.", options);

    return jsonResponse({
      ok: true,
      messageId: "gas-" + new Date().getTime(),
      remainingQuota: MailApp.getRemainingDailyQuota(),
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? String(err.message) : "Apps Script email error.",
    });
  }
}

function safeEquals(a, b) {
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
