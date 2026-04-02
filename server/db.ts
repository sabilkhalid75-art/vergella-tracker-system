import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// TODO: add feature queries here as your schema grows.

// ===== VERGELLE =====

import { desc, and, gte, lte, sql } from "drizzle-orm";
import { vergelle, prelievi, ordini, InsertVergella, InsertPrelievo, InsertOrdine } from "../drizzle/schema";

export async function createVergella(data: InsertVergella) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(vergelle).values(data);
  return (result as any).insertId;
}

export async function getVergelle(filters?: {
  cliente?: string;
  tipoVergella?: "1370" | "610";
  dataInizio?: Date;
  dataFine?: Date;
}) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [];
  if (filters?.cliente) {
    conditions.push(sql`${vergelle.cliente} LIKE ${`%${filters.cliente}%`}`);
  }
  if (filters?.tipoVergella) {
    conditions.push(eq(vergelle.tipoVergella, filters.tipoVergella));
  }
  if (filters?.dataInizio) {
    conditions.push(gte(vergelle.dataConsegna, filters.dataInizio));
  }
  if (filters?.dataFine) {
    conditions.push(lte(vergelle.dataConsegna, filters.dataFine));
  }

  const query =
    conditions.length > 0
      ? db
          .select()
          .from(vergelle)
          .where(and(...conditions))
          .orderBy(desc(vergelle.dataConsegna))
      : db.select().from(vergelle).orderBy(desc(vergelle.dataConsegna));

  return query;
}

export async function getVergellaById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(vergelle).where(eq(vergelle.id, id));
  return result[0] || null;
}

export async function updateVergella(id: number, data: Partial<InsertVergella>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(vergelle).set(data).where(eq(vergelle.id, id));
}

export async function deleteVergella(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(vergelle).where(eq(vergelle.id, id));
}

// ===== PRELIEVI =====

export async function createPrelievo(data: InsertPrelievo) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(prelievi).values(data);
  return (result as any).insertId;
}

export async function getPrelievi(filters?: {
  vergellaId?: number;
  operatoreId?: number;
  dataInizio?: Date;
  dataFine?: Date;
}) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [];
  if (filters?.vergellaId) {
    conditions.push(eq(prelievi.vergellaId, filters.vergellaId));
  }
  if (filters?.operatoreId) {
    conditions.push(eq(prelievi.operatoreId, filters.operatoreId));
  }
  if (filters?.dataInizio) {
    conditions.push(gte(prelievi.dataPrelievo, filters.dataInizio));
  }
  if (filters?.dataFine) {
    conditions.push(lte(prelievi.dataPrelievo, filters.dataFine));
  }

  const query =
    conditions.length > 0
      ? db
          .select()
          .from(prelievi)
          .where(and(...conditions))
          .orderBy(desc(prelievi.dataPrelievo))
      : db.select().from(prelievi).orderBy(desc(prelievi.dataPrelievo));

  return query;
}

export async function getPrelievoById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(prelievi).where(eq(prelievi.id, id));
  return result[0] || null;
}

export async function deletePrelievo(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(prelievi).where(eq(prelievi.id, id));
}

// ===== ORDINI =====

export async function createOrdine(data: InsertOrdine) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(ordini).values(data);
  return (result as any).insertId;
}

export async function getOrdini(filters?: {
  tipoVergella?: "1370" | "610";
  stato?: "in_attesa" | "arrivato" | "ricevuto";
}) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [];
  if (filters?.tipoVergella) {
    conditions.push(eq(ordini.tipoVergella, filters.tipoVergella));
  }
  if (filters?.stato) {
    conditions.push(eq(ordini.stato, filters.stato));
  }

  const query =
    conditions.length > 0
      ? db
          .select()
          .from(ordini)
          .where(and(...conditions))
          .orderBy(desc(ordini.dataOrdine))
      : db.select().from(ordini).orderBy(desc(ordini.dataOrdine));

  return query;
}

export async function getOrdineById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(ordini).where(eq(ordini.id, id));
  return result[0] || null;
}

export async function updateOrdine(id: number, data: Partial<InsertOrdine>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(ordini).set(data).where(eq(ordini.id, id));
}

export async function deleteOrdine(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(ordini).where(eq(ordini.id, id));
}

// ===== STATISTICHE =====

export async function getConsumoMensile(tipoVergella: "1370" | "610", mesi: number = 12) {
  const db = await getDb();
  if (!db) return [];

  const result = await db.execute(sql`
    SELECT 
      DATE_FORMAT(p.dataPrelievo, '%Y-%m') as mese,
      SUM(CAST(p.quantitaPrelevata AS DECIMAL(10,2))) as consumo
    FROM prelievi p
    JOIN vergelle v ON p.vergellaId = v.id
    WHERE v.tipoVergella = ${tipoVergella}
      AND p.dataPrelievo >= DATE_SUB(NOW(), INTERVAL ${mesi} MONTH)
    GROUP BY DATE_FORMAT(p.dataPrelievo, '%Y-%m')
    ORDER BY mese DESC
  `);

  return result as any[];
}

export async function getConsumoAnnuale(anno: number) {
  const db = await getDb();
  if (!db) return [];

  const result = await db.execute(sql`
    SELECT 
      v.tipoVergella,
      SUM(CAST(p.quantitaPrelevata AS DECIMAL(10,2))) as consumo_totale,
      COUNT(DISTINCT p.vergellaId) as num_marassoni
    FROM prelievi p
    JOIN vergelle v ON p.vergellaId = v.id
    WHERE YEAR(p.dataPrelievo) = ${anno}
    GROUP BY v.tipoVergella
  `);

  return result as any[];
}

export async function getQuantitaInMagazzino(tipoVergella: "1370" | "610") {
  const db = await getDb();
  if (!db) return { ricevuta: 0, consumata: 0, rimanente: 0 };

  const ricevutaResult = await db.execute(sql`
    SELECT SUM(CAST(v.pesoNetto AS DECIMAL(10,2))) as totale
    FROM vergelle v
    WHERE v.tipoVergella = ${tipoVergella}
  `) as any[];

  const consumataResult = await db.execute(sql`
    SELECT SUM(CAST(p.quantitaPrelevata AS DECIMAL(10,2))) as totale
    FROM prelievi p
    JOIN vergelle v ON p.vergellaId = v.id
    WHERE v.tipoVergella = ${tipoVergella}
  `) as any[];

  const ricevutaVal = ricevutaResult[0]?.totale ? parseFloat(ricevutaResult[0].totale as string) : 0;
  const consumataVal = consumataResult[0]?.totale ? parseFloat(consumataResult[0].totale as string) : 0;

  return {
    ricevuta: ricevutaVal,
    consumata: consumataVal,
    rimanente: ricevutaVal - consumataVal,
  };
}


// ===== UTENTI =====

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(users).where(eq(users.email, email));
  return result[0] || null;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).orderBy(desc(users.createdAt));
}

export async function updateUserRole(userId: number, role: "user" | "admin" | "creator" | "operatore") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({ role }).where(eq(users.id, userId));
}

// ===== IMPOSTAZIONI AZIENDA =====

export async function getAziendaSettings() {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(aziendaSettings).limit(1);
  return result[0] || null;
}

export async function updateAziendaSettings(data: Partial<InsertAziendaSettings>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getAziendaSettings();
  if (existing) {
    await db.update(aziendaSettings).set(data).where(eq(aziendaSettings.id, existing.id));
  } else {
    await db.insert(aziendaSettings).values(data as InsertAziendaSettings);
  }
}

// Importa i nuovi tipi
import { aziendaSettings, InsertAziendaSettings } from "../drizzle/schema";
