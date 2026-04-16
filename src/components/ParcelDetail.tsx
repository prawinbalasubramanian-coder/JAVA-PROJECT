import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

interface Props {
  id: Id<"landParcels">;
  onBack: () => void;
}

export default function ParcelDetail({ id, onBack }: Props) {
  const parcel = useQuery(api.landParcels.getById, { id });

  if (!parcel) {
    return (
      <div className="flex justify-center items-center h-48">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="text-gray-500 hover:text-gray-700 flex items-center gap-1 text-sm">
          ← Back to Parcels
        </button>
      </div>

      {/* Parcel Header */}
      <div className="bg-gradient-to-r from-emerald-700 to-teal-600 rounded-xl p-6 text-white">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-emerald-200 text-sm mb-1">Survey Number</p>
            <h2 className="text-2xl font-bold">{parcel.surveyNumber}</h2>
            <p className="text-emerald-200 mt-1">{parcel.village}, {parcel.taluka}, {parcel.district}</p>
          </div>
          <StatusBadge status={parcel.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Parcel Details */}
        <div className="bg-white rounded-xl border p-5">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span>📋</span> Parcel Details
          </h3>
          <div className="space-y-3">
            <DetailRow label="Parcel ID" value={parcel.parcelId} mono />
            <DetailRow label="Land Type" value={parcel.landType} />
            <DetailRow label="Land Use" value={parcel.landUse} />
            <DetailRow label="Area" value={`${parcel.area} ${parcel.areaUnit}`} />
            <DetailRow label="Market Value" value={formatCurrency(parcel.marketValue)} />
            <DetailRow label="Registration Date" value={parcel.registrationDate} />
            {parcel.description && <DetailRow label="Description" value={parcel.description} />}
          </div>
        </div>

        {/* Owner Details */}
        <div className="bg-white rounded-xl border p-5">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span>👤</span> Current Owner
          </h3>
          {parcel.owner ? (
            <div className="space-y-3">
              <DetailRow label="Name" value={parcel.owner.name} />
              <DetailRow label="Father's Name" value={parcel.owner.fatherName} />
              <DetailRow label="Aadhaar" value={parcel.owner.aadhaarNumber} mono />
              <DetailRow label="Phone" value={parcel.owner.phone} />
              {parcel.owner.email && <DetailRow label="Email" value={parcel.owner.email} />}
              <DetailRow label="Address" value={parcel.owner.address} />
              <DetailRow label="Owner Type" value={parcel.owner.ownerType} />
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No owner information available</p>
          )}
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-xl border">
        <div className="p-5 border-b">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            <span>📜</span> Transaction History
          </h3>
        </div>
        {parcel.transactions.length === 0 ? (
          <div className="p-8 text-center text-gray-500 text-sm">No transactions recorded for this parcel.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Txn ID</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Type</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Date</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">From</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">To</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Amount</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {parcel.transactions.map((txn) => (
                  <tr key={txn._id} className="border-t">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{txn.transactionId}</td>
                    <td className="px-4 py-3">
                      <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">
                        {txn.transactionType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{txn.transactionDate}</td>
                    <td className="px-4 py-3 text-gray-600">{txn.fromOwner?.name ?? "—"}</td>
                    <td className="px-4 py-3 text-gray-600">{txn.toOwner?.name ?? "—"}</td>
                    <td className="px-4 py-3 font-medium">{formatCurrency(txn.amount)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        txn.status === "Completed" ? "bg-emerald-100 text-emerald-800" : "bg-yellow-100 text-yellow-800"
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

function DetailRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between items-start gap-4 py-1.5 border-b last:border-0">
      <span className="text-sm text-gray-500 shrink-0">{label}</span>
      <span className={`text-sm font-medium text-gray-800 text-right ${mono ? "font-mono" : ""}`}>{value}</span>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    Active: "bg-emerald-500/20 text-emerald-100 border border-emerald-400",
    Disputed: "bg-red-500/20 text-red-100 border border-red-400",
    Mortgaged: "bg-yellow-500/20 text-yellow-100 border border-yellow-400",
    Transferred: "bg-blue-500/20 text-blue-100 border border-blue-400",
  };
  return (
    <span className={`text-sm font-semibold px-3 py-1.5 rounded-full ${colors[status] || "bg-gray-500/20 text-gray-100"}`}>
      {status}
    </span>
  );
}
