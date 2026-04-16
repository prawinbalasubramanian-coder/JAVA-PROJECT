import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  landParcels: defineTable({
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
  })
    .index("by_owner", ["ownerId"])
    .index("by_parcel_id", ["parcelId"])
    .index("by_district", ["district"])
    .index("by_status", ["status"])
    .searchIndex("search_parcels", {
      searchField: "surveyNumber",
      filterFields: ["district", "status"],
    }),

  landOwners: defineTable({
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
  })
    .index("by_aadhaar", ["aadhaarNumber"])
    .searchIndex("search_owners", {
      searchField: "name",
      filterFields: ["district"],
    }),

  transactions: defineTable({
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
  })
    .index("by_parcel", ["parcelId"])
    .index("by_to_owner", ["toOwnerId"])
    .index("by_transaction_id", ["transactionId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
