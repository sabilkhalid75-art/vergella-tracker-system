# Vergella Tracker — TODO

## Setup e Configurazione
- [x] Aggiornare tema colori (blu industriale)
- [x] Generare logo app e configurare branding
- [x] Aggiornare app.config.ts con nome e logo

## Modelli Dati e Storage
- [x] Definire tipo TypeScript VirgellaRecord
- [x] Implementare storage AsyncStorage con CRUD
- [x] Auto-generazione ID lotto progressivo

## Navigazione
- [x] Configurare 3 tab (Home, Archivio, Impostazioni)
- [x] Aggiungere icone tab in icon-symbol.tsx
- [x] Configurare stack navigator per Dettaglio e Nuova Registrazione

## Schermata Home
- [x] Card statistiche (totale vergelle, ultima registrazione)
- [x] Lista ultime 3 vergelle
- [x] FAB pulsante nuova registrazione

## Schermata Archivio
- [x] FlatList vergelle con SearchBar
- [x] Filtri per tipo vergella
- [x] Swipe-to-delete (pulsante elimina su card)

## Schermata Nuova Registrazione
- [x] Form con tutti i campi (dati generali + tecnici + note)
- [x] Date picker per data consegna
- [x] Dropdown tipo vergella
- [x] Validazione campi obbligatori
- [x] Salvataggio e redirect

## Schermata Dettaglio Vergella
- [x] Visualizzazione completa dati
- [x] Pulsante stampa etichetta
- [ ] Pulsante modifica (da implementare)
- [x] Pulsante elimina con conferma

## Etichetta Interna
- [x] Installare libreria QR code
- [x] Componente anteprima etichetta
- [x] QR code con dati tracciabilità
- [x] Funzione stampa/condivisione PDF

## Impostazioni
- [x] Campo nome azienda
- [x] Prefisso ID lotto personalizzabile
- [x] Esportazione dati CSV
- [x] Cancellazione dati con conferma
