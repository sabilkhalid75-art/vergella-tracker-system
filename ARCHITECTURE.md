# Architettura Sistema Vergella Tracker — Versione 2.0

## Panoramica

Sistema integrato app mobile + sito web con database cloud condiviso, autenticazione unificata, e gestione completa della tracciabilità della vergella in alluminio.

---

## Struttura Dati Principale

### Tabella: `vergelle` (Registrazioni)
```
id (UUID)
cliente (string)
data_consegna (date)
diametro (decimal)
tipo_vergella (enum: 1370, 610)
colata (string)
tempra (enum: H11, H12, H13, H14, H15, H16, H17, H18, H19)
peso_netto (decimal) — kg
allungamento (decimal) — %
carico_meccanico (decimal) — MPa
iacs (decimal) — % (conducibilità elettrica)
resistivita (decimal) — ohm·mm²/m
note (text)
created_at (timestamp)
created_by (user_id)
updated_at (timestamp)
```

### Tabella: `prelievi` (Movimenti Marassone)
```
id (UUID)
vergella_id (FK)
operatore_id (FK)
data_prelievo (timestamp)
quantita_prelevata (decimal) — kg
note (text)
created_at (timestamp)
```

### Tabella: `ordini` (Ordini Fornitori)
```
id (UUID)
tipo_vergella (enum: 1370, 610)
quantita_ordinata (decimal) — kg
data_ordine (date)
data_prevista_arrivo (date)
data_arrivo_effettiva (date)
fornitore (string)
stato (enum: in_attesa, arrivato, ricevuto)
created_by (user_id)
created_at (timestamp)
```

### Tabella: `users` (Utenti)
```
id (UUID)
email (string, unique)
password_hash (string)
nome (string)
ruolo (enum: admin, operatore)
attivo (boolean)
created_at (timestamp)
```

---

## API Endpoints (Backend tRPC)

### Vergelle
- `vergelle.create()` — Crea nuova registrazione
- `vergelle.list()` — Lista con filtri (data, tipo, cliente)
- `vergelle.getById()` — Dettaglio singola
- `vergelle.update()` — Modifica
- `vergelle.delete()` — Elimina

### Prelievi
- `prelievi.create()` — Registra prelievo (operatore)
- `prelievi.list()` — Lista prelievi con filtri
- `prelievi.getByVergella()` — Storico prelievi di una vergella

### Statistiche
- `stats.consumoMensile()` — Consumo per mese (ultimi 12 mesi)
- `stats.consumoSettimanale()` — Consumo per settimana
- `stats.consumoGiornaliero()` — Consumo per giorno
- `stats.consiglioOrdine()` — Calcolo consiglio ordine basato su ritmo
- `stats.reportAnnuale()` — Report consumo annuale

### Ordini
- `ordini.create()` — Crea ordine
- `ordini.list()` — Lista ordini
- `ordini.updateStato()` — Aggiorna stato

### Auth
- `auth.login()` — Login email/password
- `auth.logout()` — Logout
- `auth.getCurrentUser()` — Dati utente corrente

---

## Logica Consigli Ordini

**Algoritmo:**
```
consumo_medio_mensile = media(consumo ultimi 30 giorni)

IF giorni_rimanenti_mese > 5:
  IF quantita_rimanente > consumo_medio_mensile:
    consiglio = "Ordinare MENO il prossimo mese (-20%)"
    quantita_suggerita = consumo_medio_mensile * 0.8
  ELSE IF quantita_rimanente < consumo_medio_mensile * 0.5:
    consiglio = "Ordinare PIÙ il prossimo mese (+30%)"
    quantita_suggerita = consumo_medio_mensile * 1.3
  ELSE:
    consiglio = "Ordine nel range normale"
    quantita_suggerita = consumo_medio_mensile
ELSE:
  consiglio = "Prossimo mese inizia tra pochi giorni, valuta ordine urgente"
```

---

## Interfacce Utente

### App Mobile
- **Tab Home**: Dashboard operatore con ultimi prelievi
- **Tab Registra Vergella**: Form inserimento dati vergella (admin/operatore autorizzato)
- **Tab Prelievi**: Registrazione prelievo marassone (operatore)
- **Tab Archivio**: Lista vergelle con ricerca/filtri
- **Tab Profilo**: Logout, info utente

### Sito Web (Admin)
- **Dashboard**: Statistiche magazzino, grafici consumo, consigli ordini
- **Vergelle**: CRUD completo registrazioni
- **Prelievi**: Storico movimenti, filtri per operatore/data
- **Ordini**: Gestione ordini fornitori
- **Statistiche**: Report mensile/annuale, grafici consumi per tipo
- **Utenti**: Gestione ruoli e operatori
- **Impostazioni**: Configurazione app

---

## Flusso Autenticazione

1. Utente inserisce email + password
2. Backend valida credenziali e genera JWT token
3. Token salvato in `AsyncStorage` (app) / `localStorage` (web)
4. Token inviato in header `Authorization` per ogni richiesta
5. Backend valida token e controlla ruolo

---

## Sicurezza

- Password hashate con bcrypt
- JWT tokens con scadenza 24h
- HTTPS obbligatorio
- Validazione input lato server
- Rate limiting su login
- CORS configurato

---

## Prossimi Passi

1. Creare schema database PostgreSQL
2. Implementare autenticazione JWT
3. Sviluppare API tRPC
4. Aggiornare app mobile con nuovi campi
5. Creare sito web admin
6. Integrare e testare
