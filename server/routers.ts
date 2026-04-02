import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  vergelle: router({
    create: protectedProcedure
      .input(z.object({
        cliente: z.string().min(1),
        dataConsegna: z.date(),
        diametro: z.string().min(1),
        tipoVergella: z.enum(["1370", "610"]),
        colata: z.string().min(1),
        tempra: z.string().min(1),
        pesoNetto: z.string().min(1),
        allungamento: z.string().optional(),
        caricoMeccanico: z.string().optional(),
        iacs: z.string().optional(),
        resistivita: z.string().optional(),
        note: z.string().optional(),
      }))
      .mutation(({ ctx, input }) => {
        return db.createVergella({
          ...input,
          createdById: ctx.user.id,
        });
      }),
    list: protectedProcedure
      .input(z.object({
        cliente: z.string().optional(),
        tipoVergella: z.enum(["1370", "610"]).optional(),
        dataInizio: z.date().optional(),
        dataFine: z.date().optional(),
      }).optional())
      .query(({ input }) => db.getVergelle(input)),
    getById: protectedProcedure
      .input(z.number())
      .query(({ input }) => db.getVergellaById(input)),
    delete: protectedProcedure
      .input(z.number())
      .mutation(({ input }) => db.deleteVergella(input)),
  }),

  prelievi: router({
    create: protectedProcedure
      .input(z.object({
        vergellaId: z.number(),
        quantitaPrelevata: z.string().min(1),
        note: z.string().optional(),
      }))
      .mutation(({ ctx, input }) => {
        return db.createPrelievo({
          ...input,
          operatoreId: ctx.user.id,
          dataPrelievo: new Date(),
        });
      }),
    list: protectedProcedure
      .input(z.object({
        vergellaId: z.number().optional(),
        operatoreId: z.number().optional(),
        dataInizio: z.date().optional(),
        dataFine: z.date().optional(),
      }).optional())
      .query(({ input }) => db.getPrelievi(input)),
    getById: protectedProcedure
      .input(z.number())
      .query(({ input }) => db.getPrelievoById(input)),
    delete: protectedProcedure
      .input(z.number())
      .mutation(({ input }) => db.deletePrelievo(input)),
  }),

  ordini: router({
    create: protectedProcedure
      .input(z.object({
        tipoVergella: z.enum(["1370", "610"]),
        quantitaOrdinata: z.string().min(1),
        dataPrevistArrivo: z.date().optional(),
        fornitore: z.string().optional(),
      }))
      .mutation(({ ctx, input }) => {
        return db.createOrdine({
          ...input,
          createdById: ctx.user.id,
          stato: "in_attesa",
        });
      }),
    list: protectedProcedure
      .input(z.object({
        tipoVergella: z.enum(["1370", "610"]).optional(),
        stato: z.enum(["in_attesa", "arrivato", "ricevuto"]).optional(),
      }).optional())
      .query(({ input }) => db.getOrdini(input)),
    getById: protectedProcedure
      .input(z.number())
      .query(({ input }) => db.getOrdineById(input)),
    updateStato: protectedProcedure
      .input(z.object({
        id: z.number(),
        stato: z.enum(["in_attesa", "arrivato", "ricevuto"]),
        dataArrivoEffettiva: z.date().optional(),
      }))
      .mutation(({ input }) => {
        const { id, ...data } = input;
        return db.updateOrdine(id, data);
      }),
    delete: protectedProcedure
      .input(z.number())
      .mutation(({ input }) => db.deleteOrdine(input)),
  }),

  stats: router({
    consumoMensile: protectedProcedure
      .input(z.object({
        tipoVergella: z.enum(["1370", "610"]),
        mesi: z.number().default(12),
      }))
      .query(({ input }) => db.getConsumoMensile(input.tipoVergella, input.mesi)),
    consumoAnnuale: protectedProcedure
      .input(z.number())
      .query(({ input }) => db.getConsumoAnnuale(input)),
    quantitaInMagazzino: protectedProcedure
      .input(z.enum(["1370", "610"]))
      .query(({ input }) => db.getQuantitaInMagazzino(input)),
    consiglioOrdine: protectedProcedure
      .input(z.enum(["1370", "610"]))
      .query(async ({ input: tipoVergella }) => {
        const consumoUltimi30 = await db.getConsumoMensile(tipoVergella, 1);
        const consumoMensile = consumoUltimi30[0]?.consumo ? parseFloat(consumoUltimi30[0].consumo as string) : 0;
        const consumoGiornaliero = consumoMensile / 30;

        const magazzino = await db.getQuantitaInMagazzino(tipoVergella);
        const giorniRimanenti = consumoGiornaliero > 0 ? Math.floor(magazzino.rimanente / consumoGiornaliero) : 0;

        let consiglio = "";
        let quantitaSuggerita = consumoMensile;
        let urgenza = "normale";

        if (giorniRimanenti < 5) {
          urgenza = "alta";
          consiglio = "URGENTE: Ordinare subito! Scorta insufficiente.";
          quantitaSuggerita = consumoMensile * 1.5;
        } else if (giorniRimanenti > 25) {
          urgenza = "bassa";
          consiglio = "Ordinare MENO il prossimo mese (-20%)";
          quantitaSuggerita = consumoMensile * 0.8;
        } else if (giorniRimanenti < 15) {
          urgenza = "media";
          consiglio = "Ordinare PIÙ il prossimo mese (+30%)";
          quantitaSuggerita = consumoMensile * 1.3;
        } else {
          consiglio = "Ordine nel range normale";
          quantitaSuggerita = consumoMensile;
        }

        return {
          tipoVergella,
          consumoGiornaliero: Math.round(consumoGiornaliero * 100) / 100,
          consumoMensile: Math.round(consumoMensile * 100) / 100,
          quantitaRimanente: Math.round(magazzino.rimanente * 100) / 100,
          giorniRimanenti,
          quantitaSuggerita: Math.round(quantitaSuggerita * 100) / 100,
          consiglio,
          urgenza,
        };
      }),
  }),

  users: router({
    list: protectedProcedure
      .query(({ ctx }) => {
        if (ctx.user?.role !== "creator") {
          throw new Error("Unauthorized");
        }
        return db.getAllUsers();
      }),
    updateRole: protectedProcedure
      .input(z.object({
        userId: z.number(),
        role: z.enum(["user", "admin", "creator", "operatore"]),
      }))
      .mutation(({ ctx, input }) => {
        if (ctx.user?.role !== "creator") {
          throw new Error("Unauthorized");
        }
        return db.updateUserRole(input.userId, input.role);
      }),
  }),

  azienda: router({
    getSettings: protectedProcedure
      .query(() => db.getAziendaSettings()),
    updateSettings: protectedProcedure
      .input(z.object({
        nomeAzienda: z.string().optional(),
        colore: z.string().optional(),
        logo: z.string().optional(),
        descrizione: z.string().optional(),
      }))
      .mutation(({ ctx, input }) => {
        if (ctx.user?.role !== "creator") {
          throw new Error("Unauthorized");
        }
        return db.updateAziendaSettings(input);
      }),
  }),
});

export type AppRouter = typeof appRouter;
