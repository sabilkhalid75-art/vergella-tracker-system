import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "creator", "operatore"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Tabella Vergelle (Registrazioni materia prima)
export const vergelle = mysqlTable("vergelle", {
  id: int("id").autoincrement().primaryKey(),
  cliente: varchar("cliente", { length: 255 }).notNull(),
  dataConsegna: timestamp("dataConsegna").notNull(),
  diametro: varchar("diametro", { length: 50 }).notNull(), // es. "9.5"
  tipoVergella: mysqlEnum("tipoVergella", ["1370", "610"]).notNull(),
  colata: varchar("colata", { length: 100 }).notNull(), // Heat number
  tempra: varchar("tempra", { length: 50 }).notNull(), // H11, H12, H13, etc.
  pesoNetto: varchar("pesoNetto", { length: 50 }).notNull(), // kg
  allungamento: varchar("allungamento", { length: 50 }), // %
  caricoMeccanico: varchar("caricoMeccanico", { length: 50 }), // MPa
  iacs: varchar("iacs", { length: 50 }), // % conducibilità
  resistivita: varchar("resistivita", { length: 50 }), // ohm·mm²/m
  note: text("note"),
  createdById: int("createdById").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Vergella = typeof vergelle.$inferSelect;
export type InsertVergella = typeof vergelle.$inferInsert;

// Tabella Prelievi (Movimenti marassone)
export const prelievi = mysqlTable("prelievi", {
  id: int("id").autoincrement().primaryKey(),
  vergellaId: int("vergellaId").notNull(),
  operatoreId: int("operatoreId").notNull(),
  dataPrelievo: timestamp("dataPrelievo").notNull(),
  quantitaPrelevata: varchar("quantitaPrelevata", { length: 50 }).notNull(), // kg
  note: text("note"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Prelievo = typeof prelievi.$inferSelect;
export type InsertPrelievo = typeof prelievi.$inferInsert;

// Tabella Ordini (Ordini fornitori)
export const ordini = mysqlTable("ordini", {
  id: int("id").autoincrement().primaryKey(),
  tipoVergella: mysqlEnum("tipoVergella", ["1370", "610"]).notNull(),
  quantitaOrdinata: varchar("quantitaOrdinata", { length: 50 }).notNull(), // kg
  dataOrdine: timestamp("dataOrdine").defaultNow().notNull(),
  dataPrevistArrivo: timestamp("dataPrevistArrivo"),
  dataArrivoEffettiva: timestamp("dataArrivoEffettiva"),
  fornitore: varchar("fornitore", { length: 255 }),
  stato: mysqlEnum("stato", ["in_attesa", "arrivato", "ricevuto"]).default("in_attesa").notNull(),
  createdById: int("createdById").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Ordine = typeof ordini.$inferSelect;
export type InsertOrdine = typeof ordini.$inferInsert;

// Tabella Impostazioni Azienda
export const aziendaSettings = mysqlTable("azienda_settings", {
  id: int("id").autoincrement().primaryKey(),
  nomeAzienda: varchar("nomeAzienda", { length: 255 }).notNull().default("TECALCO"),
  colore: varchar("colore", { length: 50 }).notNull().default("#0a7ea4"), // Blu
  logo: text("logo"), // URL logo
  descrizione: text("descrizione"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AziendaSettings = typeof aziendaSettings.$inferSelect;
export type InsertAziendaSettings = typeof aziendaSettings.$inferInsert;
