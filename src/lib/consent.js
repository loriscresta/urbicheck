// Gestione della scelta sui cookie: unico punto che dice alla piattaforma e ai
// servizi di terze parti cosa è permesso. Regola: senza "Accetta" non parte niente
// che non sia tecnico (né marketing Meta, né registrazione della sessione, né cookie
// di provenienza della piattaforma).

export const CONSENT_KEY = "cookie_consent";

// Cookie non tecnici che vanno rimossi quando il consenso manca o viene revocato.
const NON_TECHNICAL_COOKIES = ["_fbp", "_fbc", "base44_referrer_id", "base44_referrer_origin"];

export function getStoredConsent() {
  try { return window.localStorage.getItem(CONSENT_KEY); } catch (_) { return null; }
}

function expireCookie(name) {
  try {
    document.cookie = `${name}=; Max-Age=0; Path=/`;
    document.cookie = `${name}=; Max-Age=0; Path=/; Secure; SameSite=Lax`;
    document.cookie = `${name}=; Max-Age=0; Path=/; domain=.urbicheck.it`;
  } catch (_) {}
}

/**
 * Applica la scelta ("granted" | "denied" | null) agli strumenti presenti nella pagina.
 * - Segnale Google Consent Mode sul dataLayer: è quello che ascolta la piattaforma Base44.
 * - Senza consenso: ferma la registrazione della sessione (parte al "load" della pagina,
 *   quindi va chiamata prima, all'avvio dell'app) e cancella i cookie non tecnici.
 */
export function applyConsentToPlatform(status) {
  const granted = status === "granted";
  const value = granted ? "granted" : "denied";
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(["consent", "update", {
      analytics_storage: value,
      ad_storage: value,
      ad_user_data: value,
      ad_personalization: value,
    }]);
  } catch (_) {}

  if (!granted) {
    try {
      if (window.Base44 && window.Base44.recordings && typeof window.Base44.recordings.stop === "function") {
        window.Base44.recordings.stop();
      }
    } catch (_) {}
    NON_TECHNICAL_COOKIES.forEach(expireCookie);
  }
}

/** Revoca/modifica della scelta: cancella la preferenza e ricarica, così ricompare il banner. */
export function resetConsent() {
  try { window.localStorage.removeItem(CONSENT_KEY); } catch (_) {}
  applyConsentToPlatform(null);
  try { window.location.reload(); } catch (_) {}
}
