import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";

export default function Transactions() {
  const [showForm, setShowForm] = useState(false);
  const transactions = useQuery(api.transactions.list);
  const parcels = useQuery(api.landParcels.list, {});
  const owners = useQuery(api.landOwners.list);
  const createTxn = useMutation(api.transactions.create);

  const [form, setForm] = useState({
    parcelId: "" as Id<"landParcels"> | "",
    fromOwnerId: "" as Id<"landOwners"> | "",
    toOwnerId: "" as Id<"landOwners"> | "",
    transactionType: "Sale",
    transactionDate: new Date().toISOString().split("T")[0],
    amount: "",
    documentNumber: "",
    remarks: "",
    status: "Completed",
  });
  const [loading, setLoading] = useState(false);

  const set = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.parcelId || !form.toOwnerId) {
      toast.error("Please select parcel and new owner");
      return;
    }
    setLoading(true);
    try {
      await createTxn({
        transactionId: `TXN-${Date.now().toString().slice(-8)}`,
        parcelId: form.parcelId as Id<"landParcels">,
        fromOwnerId: form.fromOwnerId ? (form.fromOwnerId as Id<"landOwners">) : undefined,
        toOwnerId: form.toOwnerId as Id<"landOwners">,
        transactionType: form.transactionType,
        transactionDate: form.transactionDate,
        amount: parseFloat(form.amount),
        documentNumber: form.documentNumber,
        remarks: form.remarks || undefined,
        status: form.status,
      });
      toast.success("Transaction recorded successfully!");
      setShowForm(false);
      setForm({
        parcelId: "",
        fromOwnerId: "",
        toOwnerId: "",
        transactionType: "Sale",
        transactionDate: new Date().toISOString().split("T")[0],
        amount: "",
        documentNumber: "",
        remarks: "",
        status: "Completed",
      });
    } catch {
      toast.error("Failed to record transaction");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Transactions</h2>
          <p className="text-sm text-gray-500">{transactions?.length ?? 0} records</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
        >
          {showForm ? "✕ Cancel" : "+ New Transaction"}
        </button>
      </div>

      {/* Transaction Form */}
      {showForm && (
        <div className="bg-white rounded-xl border p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Record New Transaction</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Land Parcel <span className="text-red-500">*</span></label>
              <select value={form.parcelId} onChange={(e) => set("parcelId", e.target.value)}
                className="form-input w-full" required>
                <option value="">Select Parcel</option>
                {parcels?.map((p) => (
                  <option key={p._id} value={p._id}>{p.surveyNumber} — {p.village}, {p.district}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Transaction Type <span className="text-red-500">*</span></label>
              <select value={form.transactionType} onChange={(e) => set("transactionType", e.target.value)}
                className="form-input w-full" required>
                {["Sale", "Transfer", "Inheritance", "Gift", "Mortgage", "Lease"].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">From Owner (Previous)</label>
              <select value={form.fromOwnerId} onChange={(e) => set("fromOwnerId", e.target.value)}
                className="form-input w-full">
                <option value="">Select Previous Owner</option>
                {owners?.map((o) => (
                  <option key={o._id} value={o._id}>{o.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">To Owner (New) <span className="text-red-500">*</span></label>
              <select value={form.toOwnerId} onChange={(e) => set("toOwnerId", e.target.value)}
                className="form-input w-full" required>
                <option value="">Select New Owner</option>
                {owners?.map((o) => (
                  <option key={o._id} value={o._id}>{o.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Transaction Date <span className="text-red-500">*</span></label>
              <input type="date" value={form.transactionDate} onChange={(e) => set("transactionDate", e.target.value)}
                className="form-input w-full" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount (₹) <span className="text-red-500">*</span></label>
              <input type="number" value={form.amount} onChange={(e) => set("amount", e.target.value)}
                placeholder="0" className="form-input w-full" required min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Document Number <span className="text-red-500">*</span></label>
              <input value={form.documentNumber} onChange={(e) => set("documentNumber", e.target.value)}
                placeholder="e.g. DOC/2024/001" className="form-input w-full" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
              <select value={form.status} onChange={(e) => set("status", e.target.value)}
                className="form-input w-full">
                {["Completed", "Pending", "Cancelled"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Remarks</label>
              <textarea value={form.remarks} onChange={(e) => set("remarks", e.target.value)}
                placeholder="Additional notes..." className="form-input w-full h-16 resize-none" />
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" disabled={loading}
                className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors">
                {loading ? "Saving..." : "Record Transaction"}
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Transactions Table */}
      <div className="bg-white rounded-xl border overflow-hidden">
        {!transactions || transactions.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">📋</div>
            <p className="text-gray-500">No transactions recorded yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-emerald-50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Txn ID</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Type</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Parcel</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">From</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">To</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Date</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Amount</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Doc No.</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((txn) => (
                  <tr key={txn._id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{txn.transactionId}</td>
                    <td className="px-4 py-3">
                      <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full font-medium">
                        {txn.transactionType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      <div className="font-medium">{txn.parcel?.surveyNumber ?? "—"}</div>
                      <div className="text-xs text-gray-400">{txn.parcel?.district}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{txn.fromOwner?.name ?? "—"}</td>
                    <td className="px-4 py-3 text-gray-700 font-medium">{txn.toOwner?.name ?? "—"}</td>
                    <td className="px-4 py-3 text-gray-600">{txn.transactionDate}</td>
                    <td className="px-4 py-3 font-semibold text-gray-800">{formatCurrency(txn.amount)}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{txn.documentNumber}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        txn.status === "Completed"
                          ? "bg-emerald-100 text-emerald-800"
                          : txn.status === "Pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                      }`}>
                        {txn.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
