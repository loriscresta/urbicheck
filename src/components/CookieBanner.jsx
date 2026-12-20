import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { trackEvent, persistClickIds, safeStorageGet, safeStorageSet } from "@/lib/metaPixel";
import { applyConsentToPlatform } from "@/lib/consent";

const CONSENT_KEY = "cookie_consent";

// Firme note del browser in-app di Facebook / Instagram: là il pixel browser
// (fbevents.js) crasha il bridge nativo (postMessage/oggetto Java) e blocca il
// render. Dentro il webview NON carichiamo il pixel: si traccia solo via CAPI.
function isFacebookInApp() {
  const ua = (navigator.userAgent || navigator.vendor || "").toString();
  return /FBAN|FBAV|FB_IAB|FBIOS|Instagram/i.test(ua);
}

export function loadMetaPixel() {
  if (window.fbq) return; // già caricato
  if (isFacebookInApp()) return; // webview FB/IG: solo CAPI, niente pixel browser
  const META_PIXEL_ID = "1962386827973256";
  !(function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n;
    n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
    t = b.createElement(e); t.async = !0; t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  window.fbq("init", META_PIXEL_ID);
  window.fbq("track", "PageView");
}

export function getConsentStatus() {
  return safeStorageGet(CONSENT_KEY); // "granted" | "denied" | null (null anche se lo storage è bloccato)
}

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = getConsentStatus();
    if (!consent) setVisible(true);
  }, []);

  const handleAccept = () => {
    safeStorageSet(CONSENT_KEY, "granted");
    applyConsentToPlatform("granted");
    loadMetaPixel();
    // Nel webview FB/IG il pixel non c'è: creiamo noi _fbc/_fbp per la CAPI
    persistClickIds();
    // Invia PageView via CAPI subito dopo il consenso
    setTimeout(() => trackEvent("PageView"), 500);
    setVisible(false);
  };

  const handleReject = () => {
    safeStorageSet(CONSENT_KEY, "denied");
    applyConsentToPlatform("denied");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-border"
      style={{ background: '#1A3A6B', fontFamily: "'IBM Plex Mono', monospace" }}
    >
      <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs text-white/80 leading-relaxed text-center sm:text-left">
          UrbiCheck usa strumenti tecnici necessari al funzionamento del servizio. Solo con il tuo consenso usa anche cookie di marketing di terze parti (Meta) per misurare le campagne pubblicitarie e registra la sessione di navigazione per migliorare il servizio. Puoi rifiutare e cambiare idea in ogni momento.{" "}
          <Link to="/cookie-policy" className="underline text-white/90 hover:text-white">
            Cookie Policy
          </Link>
        </p>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={handleReject}
            className="px-4 py-1.5 text-xs font-semibold tracking-widest uppercase text-white/80 border border-white/30 hover:bg-white/10 transition-colors"
          >
            Rifiuta
          </button>
          <button
            onClick={handleAccept}
            className="px-4 py-1.5 text-xs font-semibold tracking-widest uppercase text-white border border-white/40 hover:bg-white/10 transition-colors"
          >
            Accetta
          </button>
        </div>
      </div>
    </div>
  );
}