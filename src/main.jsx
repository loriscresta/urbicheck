import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import { applyConsentToPlatform, getStoredConsent } from '@/lib/consent'

// Prima del render e prima dell'evento "load": senza consenso ai cookie non deve
// partire la registrazione della sessione né restare alcun cookie non tecnico.
applyConsentToPlatform(getStoredConsent())

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)
