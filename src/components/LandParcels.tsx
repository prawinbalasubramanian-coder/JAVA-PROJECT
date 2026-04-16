import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";
import ParcelForm from "./ParcelForm";
import ParcelDetail from "./ParcelDetail";

export default function LandParcels() {
  const [showForm, setShowForm] = useState(false);
  const [selectedId, setSelectedId] = useState<Id<"landParcels"> | null>(null);
  const [filterDistrict, setFilterDistrict] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterType, setFilterType] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const parcels = useQuery(api.landParcels.list, {
    district: filterDistrict || undefined,
    status: filterStatus || undefined,
    landType: filterType || undefined,
  });
  const searchResults = useQuery(
    api.landParcels.search,
    searchQuery ? { query: searchQuery } : "skip"
  );
  const removeMutation = useMutation(api.landParcels.remove);

  const displayParcels = searchQuery ? searchResults ?? [] : parcels ?? [];

  const handleDelete = async (id: Id<"landParcels">, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this parcel?")) return;
    try {
      await removeMutation({ id });
      toast.success("Parcel deleted successfully");
    } catch {
      toast.error("Failed to delete parcel");
    }
  };

  if (selectedId) {
    return <ParcelDetail id={selectedId} onBack={() => setSelectedId(null)} />;
  }

  if (showForm) {
    return (
      <ParcelForm
        onSuccess={() => {
          setShowForm(false);
          toast.success("Land parcel added successfully!");
        }}
        onCancel={() => setShowForm(false)}
      />
    );
  }

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Land Parcels</h2>
          <p className="text-sm text-gray-500">{displayParcels.length} records found</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
        >
          <span>+</span> Add New Parcel
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input
          type="text"
          placeholder="🔍 Search survey number..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <select
          value={filterDistrict}
          onChange={(e) => setFilterDistrict(e.target.value)}
          className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">All Districts</option>
          {["Mumbai", "Pune", "Nashik", "Nagpur", "Aurangabad", "Thane", "Kolhapur"].map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">All Statuses</option>
          {["Active", "Disputed", "Mortgaged", "Transferred"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">All Types</option>
          {["Agricultural", "Residential", "Commercial", "Industrial", "Forest", "Wasteland"].map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border overflow-hidden">
        {displayParcels.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">🗺️</div>
            <p className="text-gray-500">No land parcels found. Add your first parcel!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-emerald-50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Parcel ID</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Survey No.</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Location</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Area</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Type</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Owner</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Market Value</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Status</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayParcels.map((parcel) => (
                  <tr
                    key={parcel._id}
                    className="border-t hover:bg-gray-50 cursor-pointer"
                    onClick={() => setSelectedId(parcel._id)}
                  >
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{parcel.parcelId}</td>
                    <td className="px-4 py-3 font-semibold text-gray-800">{parcel.surveyNumber}</td>
                    <td className="px-4 py-3 text-gray-600">
                      <div>{parcel.village}</div>
                      <div className="text-xs text-gray-400">{parcel.taluka}, {parcel.district}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {parcel.area} {parcel.areaUnit}
                    </td>
                    <td className="px-4 py-3">
                      <span className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full">
                        {parcel.landType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{parcel.owner?.name ?? "—"}</td>
                    <td className="px-4 py-3 text-gray-700 font-medium">{formatCurrency(parcel.marketValue)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={parcel.status} />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={(e) => handleDelete(parcel._id, e)}
                        className="text-red-500 hover:text-red-700 text-xs px-2 py-1 rounded hover:bg-red-50"
                      >
                        Delete
                      </button>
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
