import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const list = query({
  args: {
    district: v.optional(v.string()),
    status: v.optional(v.string()),
    landType: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let parcelsQuery = ctx.db.query("landParcels");

    let parcels;
    if (args.district) {
      parcels = await parcelsQuery
        .withIndex("by_district", (q) => q.eq("district", args.district!))
        .collect();
    } else {
      parcels = await parcelsQuery.order("desc").collect();
    }

    if (args.status) {
      parcels = parcels.filter((p) => p.status === args.status);
    }
    if (args.landType) {
      parcels = parcels.filter((p) => p.landType === args.landType);
    }

    const enriched = await Promise.all(
      parcels.map(async (parcel) => {
        const owner = await ctx.db.get(parcel.ownerId);
        return { ...parcel, owner };
      })
    );
    return enriched;
  },
});

export const getById = query({
  args: { id: v.id("landParcels") },
  handler: async (ctx, args) => {
    const parcel = await ctx.db.get(args.id);
    if (!parcel) return null;
    const owner = await ctx.db.get(parcel.ownerId);
    const transactions = await ctx.db
      .query("transactions")
      .withIndex("by_parcel", (q) => q.eq("parcelId", args.id))
      .order("desc")
      .collect();
    const enrichedTxns = await Promise.all(
      transactions.map(async (txn) => {
        const toOwner = await ctx.db.get(txn.toOwnerId);
        const fromOwner = txn.fromOwnerId ? await ctx.db.get(txn.fromOwnerId) : null;
        return { ...txn, toOwner, fromOwner };
      })
    );
    return { ...parcel, owner, transactions: enrichedTxns };
  },
});

export const search = query({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    if (!args.query.trim()) return [];
    const results = await ctx.db
      .query("landParcels")
      .withSearchIndex("search_parcels", (q) => q.search("surveyNumber", args.query))
      .take(10);
    const enriched = await Promise.all(
      results.map(async (parcel) => {
        const owner = await ctx.db.get(parcel.ownerId);
        return { ...parcel, owner };
      })
    );
    return enriched;
  },
});

export const create = mutation({
  args: {
    parcelId: v.string(),
    surveyNumber: v.string(),
    district: v.string(),
    taluka: v.string(),
    village: v.string(),
    area: v.number(),
    areaUnit: v.string(),
    landType: v.string(),
    landUse: v.string(),
    status: v.string(),
    ownerId: v.id("landOwners"),
    registrationDate: v.string(),
    marketValue: v.number(),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    return await ctx.db.insert("landParcels", args);
  },
});

export const update = mutation({
  args: {
    id: v.id("landParcels"),
    surveyNumber: v.optional(v.string()),
    district: v.optional(v.string()),
    taluka: v.optional(v.string()),
    village: v.optional(v.string()),
    area: v.optional(v.number()),
    areaUnit: v.optional(v.string()),
    landType: v.optional(v.string()),
    landUse: v.optional(v.string()),
    status: v.optional(v.string()),
    marketValue: v.optional(v.number()),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const { id, ...rest } = args;
    await ctx.db.patch(id, rest);
  },
});

export const remove = mutation({
  args: { id: v.id("landParcels") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    await ctx.db.delete(args.id);
  },
});

export const stats = query({
  args: {},
  handler: async (ctx) => {
    const parcels = await ctx.db.query("landParcels").collect();
    const owners = await ctx.db.query("landOwners").collect();
    const transactions = await ctx.db.query("transactions").collect();

    const totalArea = parcels.reduce((sum, p) => sum + p.area, 0);
    const totalValue = parcels.reduce((sum, p) => sum + p.marketValue, 0);
    const byStatus = parcels.reduce(
      (acc, p) => {
        acc[p.status] = (acc[p.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );
    const byType = parcels.reduce(
      (acc, p) => {
        acc[p.landType] = (acc[p.landType] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    return {
      totalParcels: parcels.length,
      totalOwners: owners.length,
      totalTransactions: transactions.length,
      totalArea,
      totalValue,
      byStatus,
      byType,
    };
  },
});
