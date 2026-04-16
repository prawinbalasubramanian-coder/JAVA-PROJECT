import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

type Tab = "dashboard" | "parcels" | "owners" | "transactions";

export default function Dashboard({ onNavigate }: { onNavigate: (tab: Tab) => void }) {
  const stats = useQuery(api.landParcels.stats);
  const recentParcels = useQuery(api.landParcels.list, {});
  const recentTransactions = useQuery(api.transactions.list);

  const statCards = [
    {
      label: "Total Parcels",
      value: stats?.totalParcels ?? 0,
      icon: "🗺️",
      color: "bg-blue-50 border-blue-200",
      textColor: "text-blue-700",
      tab: "parcels" as Tab,
    },
    {
      label: "Registered Owners",
      value: stats?.totalOwners ?? 0,
      icon: "👤",
      color: "bg-emerald-50 border-emerald-200",
      textColor: "text-emerald-700",
      tab: "owners" as Tab,
    },
    {
      label: "Transactions",
      value: stats?.totalTransactions ?? 0,
      icon: "📋",
      color: "bg-purple-50 border-purple-200",
      textColor: "text-purple-700",
      tab: "transactions" as Tab,
    },
    {
      label: "Total Area (Acres)",
      value: stats ? stats.totalArea.toFixed(2) : "0.00",
      icon: "📐",
      color: "bg-orange-50 border-orange-200",
      textColor: "text-orange-700",
      tab: "parcels" as Tab,
    },
  ];

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-700 to-teal-600 rounded-xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-1">Welcome to Land Registry Portal</h2>
        <p className="text-emerald-100 text-sm">
          Manage land parcels, ownership records, and property transactions securely.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <button
            key={card.label}
            onClick={() => onNavigate(card.tab)}
            className={`${card.color} border rounded-xl p-4 text-left hover:shadow-md transition-all`}
          >
            <div className="text-2xl mb-2">{card.icon}</div>
            <div className={`text-2xl font-bold ${card.textColor}`}>{card.value}</div>
            <div className="text-sm text-gray-600 mt-1">{card.label}</div>
          </button>
        ))}
      </div>

      {/* Total Market Value */}
      {stats && stats.totalValue > 0 && (
        <div className="bg-gradient-to-r from-yellow-50 to-amber-50 border border-amber-200 rounded-xl p-5 flex items-center gap-4">
          <div className="text-4xl">💰</div>
          <div>
            <div className="text-sm text-amber-700 font-medium">Total Market Value of Registered Land</div>
            <div className="text-2xl font-bold text-amber-800">{formatCurrency(stats.totalValue)}</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Land by Status */}
        {stats && Object.keys(stats.byStatus).length > 0 && (
          <div className="bg-white rounded-xl border p-5">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span>📊</span> Land by Status
            </h3>
            <div className="space-y-3">
              {Object.entries(stats.byStatus).map(([status, count]) => {
                const total = stats.totalParcels;
                const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                const colors: Record<string, string> = {
                  Active: "bg-emerald-500",
                  Disputed: "bg-red-500",
                  Mortgaged: "bg-yellow-500",
                  Transferred: "bg-blue-500",
                };
                return (
                  <div key={status}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700">{status}</span>
                      <span className="font-medium">{count} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${colors[status] || "bg-gray-400"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Land by Type */}
        {stats && Object.keys(stats.byType).length > 0 && (
          <div className="bg-white rounded-xl border p-5">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span>🏷️</span> Land by Type
            </h3>
            <div className="space-y-2">
              {Object.entries(stats.byType).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between py-2 border-b last:border-0">
                  <span className="text-sm text-gray-700">{type}</span>
                  <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2.5 py-1 rounded-full">
                    {count} parcels
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recent Parcels */}
      {recentParcels && recentParcels.length > 0 && (
        <div className="bg-white rounded-xl border">
          <div className="p-5 border-b flex items-center justify-between">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <span>🗺️</span> Recent Land Parcels
            </h3>
            <button
              onClick={() => onNavigate("parcels")}
              className="text-sm text-emerald-600 hover:text-emerald-800 font-medium"
            >
              View All →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Parcel ID</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Survey No.</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">District</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Owner</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentParcels.slice(0, 5).map((parcel) => (
                  <tr key={parcel._id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{parcel.parcelId}</td>
                    <td className="px-4 py-3 font-medium">{parcel.surveyNumber}</td>
                    <td className="px-4 py-3 text-gray-600">{parcel.district}</td>
                    <td className="px-4 py-3 text-gray-600">{parcel.owner?.name ?? "—"}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={parcel.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {recentParcels && recentParcels.length === 0 && (
        <div className="bg-white rounded-xl border p-12 text-center">
          <div className="text-5xl mb-4">🏗️</div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Records Yet</h3>
          <p className="text-gray-500 text-sm mb-6">
            Start by adding land owners and parcels to the system.
          </p>
          <div className="flex justify-center gap-3">
            <button
              onClick={() => onNavigate("owners")}
              className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700"
            >
              Add Owner
            </button>
            <button
              onClick={() => onNavigate("parcels")}
              className="px-4 py-2 border border-emerald-600 text-emerald-600 rounded-lg text-sm font-medium hover:bg-emerald-50"
            >
              Add Parcel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    Active: "bg-emerald-100 text-emerald-800",
    Disputed: "bg-red-100 text-red-800",
    Mortgaged: "bg-yellow-100 text-yellow-800",
    Transferred: "bg-blue-100 text-blue-800",
  };
  return (
    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${colors[status] || "bg-gray-100 text-gray-700"}`}>
      {status}
    </span>
  );
}
