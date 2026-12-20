import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { getStoredConsent, resetConsent } from "@/lib/consent";

// Cookie Policy unica: servita sia su /cookie-policy sia su /cookie.
// REGOLA: questo testo deve descrivere ciò che il sito fa davvero. Se si aggiunge o
// si toglie uno strumento (pixel, analytics, font, mappe...), va aggiornata questa pagina.

const H2 = "text-base font-bold text-gray-900 mb-3 border-b border-gray-200 pb-2";
const TH = "border border-gray-200 px-3 py-2 text-left";
const TD = "border border-gray-200 px-3 py-2 align-top";

function Table({ head, rows }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr className="bg-gray-100">
            {head.map((h) => <th key={h} className={TH}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
              {row.map((cell, j) => (
                <td key={j} className={TD + (j === 0 ? " font-semibold" : "")}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ConsentBox() {
  const consent = getStoredConsent();
  const label =
    consent === "granted" ? "Hai accettato gli strumenti facoltativi."
    : consent === "denied" ? "Hai rifiutato gli strumenti facoltativi."
    : "Non hai ancora espresso una scelta.";
  return (
    <div className="p-4 rounded-lg border border-blue-200 bg-blue-50">
      <p className="text-xs text-blue-900 font-semibold mb-2">La tua scelta attuale: {label}</p>
      <button
        type="button"
        onClick={resetConsent}
        className="px-4 py-2 text-xs font-semibold tracking-widest uppercase text-white"
        style={{ background: "#1A3A6B" }}
      >
        Modifica la scelta
      </button>
      <p className="text-xs text-blue-900/80 mt-2">
        Il pulsante cancella la scelta salvata e i cookie facoltativi, poi ripropone il banner.
      </p>
    </div>
  );
}

export default function CookiePolicyPage() {
  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
      <div className="max-w-3xl mx-auto px-6 py-10">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-8">
          <ArrowLeft className="w-4 h-4" /> Torna all'app
        </Link>

        <h1 className="text-2xl font-bold mb-1" style={{ color: "#1A3A6B" }}>Cookie Policy — UrbiCheck</h1>
        <p className="text-xs text-gray-500 mb-8">Aggiornata: 20 dicembre 2026 | Versione 2.0 | Reg. UE 2016/679 (GDPR) e art. 122 D.Lgs. 196/2003</p>

        <div className="space-y-8 text-sm text-gray-700 leading-relaxed">

          <section>
            <h2 className={H2}>1. In breve</h2>
            <ul className="space-y-1 list-disc list-inside">
              <li>Gli strumenti <strong>tecnici</strong> servono a far funzionare il servizio e sono sempre attivi.</li>
              <li>Gli strumenti <strong>facoltativi</strong> (marketing Meta e registrazione della sessione) si attivano <strong>solo se premi "Accetta"</strong> nel banner.</li>
              <li>Se premi "Rifiuta", o non scegli, gli strumenti facoltativi restano spenti.</li>
              <li>Puoi cambiare idea in ogni momento da questa pagina.</li>
            </ul>
            <p className="mt-3 text-xs text-gray-500">
              Per "cookie" si intendono qui anche gli strumenti analoghi, come la memoria locale del browser (localStorage e sessionStorage).
            </p>
          </section>

          <section>
            <h2 className={H2}>2. La tua scelta</h2>
            <ConsentBox />
          </section>

          <section>
            <h2 className={H2}>3. Strumenti tecnici (sempre attivi, senza consenso)</h2>
            <Table
              head={["Nome", "Tipo", "A cosa serve", "Durata"]}
              rows={[
                ["base44_access_token", "Memoria locale", "Mantiene l'accesso all'account dopo il login", "Fino al logout"],
                ["base44_app_id, base44_functions_version, base44_from_url", "Memoria locale", "Funzionamento dell'applicazione e ritorno alla pagina giusta dopo il login", "Fino a cancellazione dal browser"],
                ["cookie_consent", "Memoria locale", "Ricorda la tua scelta sugli strumenti facoltativi", "Fino a modifica o cancellazione"],
                ["urbicheck_pending_search, urbicheck_pending_batch, urbicheck_last_charge", "Memoria di sessione", "Conservano la ricerca in corso durante login o pagamento", "Chiusura della scheda"],
                ["base44_sign_out_token", "Cookie", "Completa la disconnessione dall'account", "60 secondi"],
              ]}
            />
            <p className="mt-3">
              <strong>Statistiche d'uso di prima parte.</strong> La piattaforma che ospita il servizio (Base44) conta le pagine visitate
              per produrre statistiche d'uso riservate al Titolare. Usa un identificativo casuale di sessione
              (<span className="font-semibold">base44_analytics_session_id</span>, memoria locale). Questi dati non vengono usati per pubblicità
              e non vengono ceduti a terzi per finalità proprie.
            </p>
          </section>

          <section>
            <h2 className={H2}>4. Strumenti facoltativi (solo con il tuo consenso)</h2>

            <h3 className="text-sm font-bold text-gray-900 mb-2">4.1 Marketing — Meta (Facebook e Instagram)</h3>
            <p className="mb-3">
              Servono a misurare i risultati delle campagne pubblicitarie di UrbiCheck su Facebook e Instagram.
              Fornitore: Meta Platforms Ireland Ltd.{" "}
              <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer" className="underline text-blue-600 hover:text-blue-800">
                Informativa privacy di Meta
              </a>
            </p>
            <Table
              head={["Strumento", "Cosa fa", "Durata"]}
              rows={[
                ["Meta Pixel", "Script di Meta caricato nel browser. Non viene caricato nel browser interno delle app Facebook e Instagram.", "—"],
                ["_fbp (cookie)", "Identificativo del browser usato da Meta per la misurazione", "90 giorni"],
                ["_fbc (cookie)", "Identificativo del click sull'annuncio da cui sei arrivato", "90 giorni"],
                ["Conversions API", "Invio a Meta, dai nostri server, degli eventi di navigazione e conversione (ad esempio: pagina visitata, ricerca, report generato, registrazione, iscrizione alla lista d'attesa, acquisto) insieme a: indirizzo della pagina, indirizzo IP, tipo di browser, identificativi _fbp e _fbc e, se hai un account, l'email in forma cifrata non reversibile (hash SHA-256).", "—"],
              ]}
            />

            <h3 className="text-sm font-bold text-gray-900 mt-5 mb-2">4.2 Registrazione della sessione</h3>
            <p>
              Uno strumento della piattaforma Base44 registra come viene usata la pagina (clic, scorrimento, pagine visitate, errori tecnici)
              per individuare malfunzionamenti e migliorare il servizio. Il contenuto dei campi compilati viene mascherato e gli indirizzi
              email presenti nella pagina vengono oscurati. Le registrazioni sono conservate sulla piattaforma Base44, sono consultabili solo dal Titolare e puoi chiederne la cancellazione
              scrivendo ai contatti indicati sotto. Se accetti durante una visita, la registrazione parte dalla visita successiva.
            </p>

            <h3 className="text-sm font-bold text-gray-900 mt-5 mb-2">4.3 Cookie di provenienza</h3>
            <p>
              <span className="font-semibold">base44_referrer_id</span> e <span className="font-semibold">base44_referrer_origin</span> (cookie, 30 giorni)
              indicano da quale sito sei arrivato. Vengono conservati solo con il tuo consenso: in sua assenza sono cancellati all'apertura della pagina.
            </p>
          </section>

          <section>
            <h2 className={H2}>5. Servizi esterni che ricevono il tuo indirizzo IP</h2>
            <p className="mb-3">
              Per mostrare caratteri, mappe e pagine di pagamento il tuo browser si collega direttamente ad alcuni servizi esterni.
              Questi servizi non installano cookie sul sito UrbiCheck, ma ricevono l'indirizzo IP del tuo dispositivo, come avviene per ogni collegamento internet.
            </p>
            <Table
              head={["Servizio", "A cosa serve"]}
              rows={[
                ["Google Fonts (Google Ireland Ltd.)", "Caratteri tipografici del sito"],
                ["unpkg.com", "Librerie software per le mappe e per la registrazione della sessione"],
                ["OpenStreetMap", "Mappa di base"],
                ["Esri ArcGIS", "Immagini satellitari nella mappa del report"],
                ["Agenzia delle Entrate — cartografia catastale", "Strato catastale sovrapposto alla mappa"],
                ["Stripe", "Pagamenti: avvengono sulla pagina di Stripe, che usa propri cookie tecnici sul proprio dominio"],
              ]}
            />
            <p className="mt-3 text-xs text-gray-500">
              <a href="https://stripe.com/it/privacy" target="_blank" rel="noopener noreferrer" className="underline text-blue-600 hover:text-blue-800">Privacy Stripe</a>
              {" · "}
              <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="underline text-blue-600 hover:text-blue-800">Privacy Google</a>
            </p>
          </section>

          <section>
            <h2 className={H2}>6. Trasferimenti fuori dall'Unione Europea</h2>
            <p>
              Alcuni fornitori indicati in questa pagina (Base44, Stripe, Google e, solo con il tuo consenso, Meta) possono trattare dati negli Stati Uniti.
              I dettagli sono nella <Link to="/privacy" className="underline text-blue-600 hover:text-blue-800">Privacy Policy</Link>.
            </p>
          </section>

          <section>
            <h2 className={H2}>7. Come gestire i cookie dal browser</h2>
            <p className="mb-3">Oltre al pulsante al punto 2, puoi cancellare o bloccare i cookie dalle impostazioni del browser:</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                ["Chrome", "https://support.google.com/chrome/answer/95647"],
                ["Firefox", "https://support.mozilla.org/it/kb/protezione-antitracciamento-avanzata-firefox"],
                ["Safari", "https://support.apple.com/it-it/guide/safari/sfri11471/mac"],
                ["Edge", "https://support.microsoft.com/it-it/microsoft-edge/eliminare-i-cookie-in-microsoft-edge"],
              ].map(([browser, url]) => (
                <a key={browser} href={url} target="_blank" rel="noopener noreferrer"
                  className="block p-3 rounded border border-gray-200 text-xs hover:border-blue-300 hover:bg-blue-50 transition-colors">
                  <span className="font-semibold text-blue-600">{browser}</span>
                  <span className="block text-gray-400 mt-0.5">Guida ufficiale →</span>
                </a>
              ))}
            </div>
            <p className="mt-3 text-xs text-gray-500">Bloccare gli strumenti tecnici può impedire il funzionamento del servizio (ad esempio l'accesso all'account).</p>
          </section>

          <section>
            <h2 className={H2}>8. Titolare del trattamento e contatti</h2>
            <ul className="space-y-1 text-sm">
              <li><strong>Dell'Aria Claudia Giuseppina</strong> (impresa individuale)</li>
              <li>Via Costa 44, 15026 Carentino (AL)</li>
              <li>P.IVA: 02655840060 | C.F.: DLLCDG89C58G580S | REA: AL-301497</li>
              <li>Email: <a href="mailto:info@urbicheck.it" className="underline">info@urbicheck.it</a></li>
              <li>PEC: <a href="mailto:claudiadellaria@pec.it" className="underline">claudiadellaria@pec.it</a></li>
            </ul>
            <p className="mt-3">
              Puoi esercitare i diritti previsti dagli artt. 15-22 GDPR scrivendo ai contatti sopra e proporre reclamo al{" "}
              <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer" className="underline text-blue-600 hover:text-blue-800">Garante per la protezione dei dati personali</a>.
            </p>
          </section>

          <section>
            <h2 className={H2}>9. Modifiche</h2>
            <p>Se cambiano gli strumenti usati dal sito, questa pagina viene aggiornata e, quando serve un nuovo consenso, il banner viene riproposto.</p>
          </section>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-200 text-xs text-gray-400 text-center">
          <Link to="/privacy" className="hover:underline mr-4">Privacy Policy</Link>
          <Link to="/termini" className="hover:underline">Termini e Condizioni</Link>
        </div>
      </div>
    </div>
  );
}
