import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const txns = await ctx.db.query("transactions").order("desc").collect();
    return await Promise.all(
      txns.map(async (txn) => {
        const parcel = await ctx.db.get(txn.parcelId);
        const toOwner = await ctx.db.get(txn.toOwnerId);
        const fromOwner = txn.fromOwnerId ? await ctx.db.get(txn.fromOwnerId) : null;
        return { ...txn, parcel, toOwner, fromOwner };
      })
    );
  },
});

export const create = mutation({
  args: {
    transactionId: v.string(),
    parcelId: v.id("landParcels"),
    fromOwnerId: v.optional(v.id("landOwners")),
    toOwnerId: v.id("landOwners"),
    transactionType: v.string(),
    transactionDate: v.string(),
    amount: v.number(),
    documentNumber: v.string(),
    remarks: v.optional(v.string()),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const txnId = await ctx.db.insert("transactions", args);

    // Update parcel owner if it's a transfer
    if (args.transactionType === "Transfer" || args.transactionType === "Sale") {
      await ctx.db.patch(args.parcelId, { ownerId: args.toOwnerId });
    }

    return txnId;
  },
});
