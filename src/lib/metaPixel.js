import { metaCapi } from "@/functions/metaCapi";

const CONSENT_KEY = "cookie_consent";
const CLICK_ID_MAX_AGE = 90 * 24 * 60 * 60; // 90 giorni, come i cookie del pixel

// Lo storage può essere bloccato (webview, modalità private): mai far cadere la pagina.
export function safeStorageGet(key) {
  try { return window.localStorage.getItem(key); } catch (_) { return null; }
}

export function safeStorageSet(key, value) {
  try { window.localStorage.setItem(key, value); return true; } catch (_) { return false; }
}

export function hasMarketingConsent() {
  return safeStorageGet(CONSENT_KEY) === "granted";
}

/**
 * ID evento per la deduplicazione pixel/CAPI. crypto.randomUUID non esiste sulle
 * WebView Android vecchie (< Chrome 92): senza fallback l'errore faceva cadere
 * il componente che tracciava.
 */
export function newEventId() {
  try {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      const b = window.crypto.getRandomValues(new Uint8Array(16));
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
      return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
    }
  } catch (_) {}
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}-${Math.random().toString(16).slice(2)}`;
}

function getCookieValue(name) {
  try {
    const match = document.cookie.match(new RegExp("(^|;\\s*)" + name + "=([^;]+)"));
    return match ? match[2] : undefined;
  } catch (_) {
    return undefined;
  }
}

function setFirstPartyCookie(name, value) {
  try {
    const host = window.location.hostname || "";
    const domain = /(^|\.)urbicheck\.it$/i.test(host) ? "; domain=.urbicheck.it" : "";
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${name}=${value}; max-age=${CLICK_ID_MAX_AGE}; path=/${domain}; SameSite=Lax${secure}`;
  } catch (_) {}
}

// Identificativo del click sull'annuncio (?fbclid=...). Letto all'avvio e tenuto SOLO
// in memoria: la SPA cambia URL e lo perderebbe. Viene scritto in un cookie soltanto
// dopo il consenso marketing (vedi persistClickIds).
let pendingFbclid = null;
let pendingFbclidAt = 0;
try {
  const v = new URLSearchParams(window.location.search).get("fbclid");
  if (v && /^[A-Za-z0-9_-]{8,500}$/.test(v)) {
    pendingFbclid = v;
    pendingFbclidAt = Date.now();
  }
} catch (_) {}

/**
 * Da chiamare solo con consenso marketing. Dentro il browser interno di FB/IG il
 * pixel browser non viene caricato, quindi nessuno crea i cookie _fbc/_fbp e gli
 * eventi CAPI partivano senza identificativo: Meta non poteva attribuirli all'annuncio.
 * Qui li creiamo noi nel formato documentato da Meta:
 *   _fbc = fb.1.<ms del click>.<fbclid>      _fbp = fb.1.<ms>.<numero casuale>
 */
export function persistClickIds() {
  if (!hasMarketingConsent()) return;
  try {
    if (pendingFbclid) {
      const current = getCookieValue("_fbc");
      if (!current || !current.endsWith("." + pendingFbclid)) {
        setFirstPartyCookie("_fbc", `fb.1.${pendingFbclidAt}.${pendingFbclid}`);
      }
    }
    // _fbp: lo genera il pixel quando c'è. Lo creiamo noi solo se il pixel non è caricato.
    if (!getCookieValue("_fbp") && typeof window.fbq === "undefined") {
      const rnd = Math.floor(Math.random() * 9000000000) + 1000000000;
      setFirstPartyCookie("_fbp", `fb.1.${Date.now()}.${rnd}`);
    }
  } catch (_) {}
}

function currentFbc() {
  const cookie = getCookieValue("_fbc");
  if (cookie) return cookie;
  return pendingFbclid ? `fb.1.${pendingFbclidAt}.${pendingFbclid}` : undefined;
}

/**
 * Traccia un evento sia sul pixel browser (fbq) che via CAPI server-side (metaCapi).
 * Usa lo stesso event_id per la deduplicazione.
 * Invoca solo se cookie_consent = "granted".
 * Non lancia mai eccezioni: il tracciamento non deve poter rompere la pagina.
 *
 * @param {string} eventName  es. "PageView", "Search", "Lead", "CompleteRegistration"
 * @param {object} options    { customData, email }
 */
export function trackEvent(eventName, options = {}) {
  try {
    if (!hasMarketingConsent()) return;

    const { customData = {}, email, _event_id } = options || {};
    // Usa event_id esterno se fornito (es. Purchase già inviato via fbq diretto), altrimenti genera uno nuovo
    const event_id = _event_id || newEventId();
    const event_source_url = window.location.href;

    persistClickIds();

    // 1. Pixel browser — stesso event_id per deduplicazione (solo se non già inviato esternamente)
    if (!_event_id && typeof window.fbq !== "undefined") {
      try { window.fbq("track", eventName, customData, { eventID: event_id }); } catch (_) {}
    }

    // 2. CAPI server-side — stesso event_id
    Promise.resolve(
      metaCapi({
        event_name: eventName,
        event_id,
        event_source_url,
        email: email || undefined,
        custom_data: Object.keys(customData).length > 0 ? customData : undefined,
        fbp: getCookieValue("_fbp"),
        fbc: currentFbc(),
      })
    ).catch((err) => console.warn("[metaCapi] error:", err));
  } catch (err) {
    console.warn("[trackEvent] error:", err);
  }
}
