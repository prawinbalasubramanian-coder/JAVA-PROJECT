import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("landOwners").order("desc").collect();
  },
});

export const getById = query({
  args: { id: v.id("landOwners") },
  handler: async (ctx, args) => {
    const owner = await ctx.db.get(args.id);
    if (!owner) return null;
    const parcels = await ctx.db
      .query("landParcels")
      .withIndex("by_owner", (q) => q.eq("ownerId", args.id))
      .collect();
    return { ...owner, parcels };
  },
});

export const search = query({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    if (!args.query.trim()) return [];
    return await ctx.db
      .query("landOwners")
      .withSearchIndex("search_owners", (q) => q.search("name", args.query))
      .take(10);
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    fatherName: v.string(),
    aadhaarNumber: v.string(),
    phone: v.string(),
    email: v.optional(v.string()),
    address: v.string(),
    district: v.string(),
    state: v.string(),
    pincode: v.string(),
    ownerType: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    return await ctx.db.insert("landOwners", args);
  },
});

export const update = mutation({
  args: {
    id: v.id("landOwners"),
    name: v.optional(v.string()),
    fatherName: v.optional(v.string()),
    phone: v.optional(v.string()),
    email: v.optional(v.string()),
    address: v.optional(v.string()),
    district: v.optional(v.string()),
    state: v.optional(v.string()),
    pincode: v.optional(v.string()),
    ownerType: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const { id, ...rest } = args;
    await ctx.db.patch(id, rest);
  },
});

export const remove = mutation({
  args: { id: v.id("landOwners") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    await ctx.db.delete(args.id);
  },
});
