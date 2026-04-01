# Vergella Tracker — Piano di Design UI

## Identità Visiva

- **Nome app**: Vergella Tracker
- **Brand**: Industriale, professionale, pulito
- **Colori principali**:
  - Primary: `#1B4F72` (blu acciaio industriale)
  - Accent: `#2E86C1` (azzurro tecnico)
  - Background: `#F4F6F7` (grigio chiaro)
  - Surface: `#FFFFFF`
  - Success: `#1E8449`
  - Warning: `#D4AC0D`
  - Error: `#C0392B`
  - Foreground: `#1C2833`
  - Muted: `#717D7E`
  - Border: `#D5D8DC`

---

## Schermate

### 1. Home / Dashboard (Tab: Home)
- **Contenuto**: Riepilogo rapido — numero totale vergelle registrate, ultime 3 registrazioni recenti, pulsante rapido "Nuova Registrazione"
- **Layout**: Header con logo + titolo, card statistiche, lista preview ultime vergelle, FAB (Floating Action Button) per nuova registrazione

### 2. Lista Vergelle (Tab: Archivio)
- **Contenuto**: FlatList di tutte le vergelle registrate, con filtri per tipo e data
- **Layout**: SearchBar in alto, chip filtri tipo vergella, lista card con ID, tipo, data consegna, peso
- **Azioni**: Tap su card → Dettaglio; swipe left → Elimina

### 3. Nuova Registrazione (Modal/Screen)
- **Contenuto**: Form completo per inserimento vergella
- **Campi**:
  - ID Lotto (auto-generato + editabile)
  - Data di Consegna (date picker)
  - Fornitore
  - Tipo Vergella (dropdown: es. 6060, 6063, 6082, 1050, altro)
  - Diametro (mm)
  - Peso Lordo (kg)
  - Peso Netto (kg)
  - Numero Colli / Marassoni
  - Allungamento (%)
  - Carico di Rottura (MPa)
  - Carico di Snervamento (MPa)
  - Durezza (HB)
  - Numero Certificato
  - Colata / Heat Number
  - Note
- **Layout**: ScrollView con sezioni raggruppate (Dati Generali, Dati Tecnici, Note), pulsante "Salva e Genera Etichetta"

### 4. Dettaglio Vergella (Screen)
- **Contenuto**: Tutti i dati della vergella registrata in sola lettura
- **Layout**: Header con ID e badge tipo, sezioni dati, pulsante "Stampa Etichetta", pulsante "Modifica", pulsante "Elimina"

### 5. Etichetta (Modal/Screen)
- **Contenuto**: Anteprima etichetta interna da stampare
- **Layout**:
  - Logo azienda (placeholder)
  - ID Lotto grande
  - QR Code con dati tracciabilità
  - Tipo vergella, Fornitore, Data consegna
  - Dati tecnici principali (peso, allungamento, carico rottura)
  - N° Certificato, Colata
  - Pulsante "Stampa" / "Condividi PDF"

### 6. Impostazioni (Tab: Impostazioni)
- **Contenuto**: Nome azienda, logo azienda, prefisso ID lotto, gestione dati (esporta CSV, cancella tutto)
- **Layout**: Lista settings con sezioni

---

## Flussi Principali

### Flusso Registrazione Vergella
1. Home → tap FAB "+" o "Nuova Registrazione"
2. Form Nuova Registrazione → compilazione campi
3. Tap "Salva e Genera Etichetta"
4. Redirect a Dettaglio Vergella con conferma
5. Tap "Stampa Etichetta" → Anteprima Etichetta → Stampa/Condividi

### Flusso Ricerca e Tracciabilità
1. Tab Archivio → SearchBar o filtri
2. Tap su vergella → Dettaglio
3. Tap "Stampa Etichetta" → ristampa etichetta

---

## Navigazione

- **Tab Bar** (3 tab):
  - 🏠 Home
  - 📋 Archivio
  - ⚙️ Impostazioni
- **Modal stack** per Nuova Registrazione e Etichetta
- **Push navigation** per Dettaglio Vergella

---

## Componenti Chiave

- `VirgellaCard` — card lista con ID, tipo, data, peso
- `LabelPreview` — anteprima etichetta con QR code
- `FormSection` — sezione form con titolo e campi raggruppati
- `StatCard` — card statistica per dashboard
- `TypeBadge` — badge colorato per tipo vergella
