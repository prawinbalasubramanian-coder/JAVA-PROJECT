import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";
import OwnerForm from "./OwnerForm";

export default function LandOwners() {
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const owners = useQuery(api.landOwners.list);
  const searchResults = useQuery(
    api.landOwners.search,
    searchQuery ? { query: searchQuery } : "skip"
  );
  const removeMutation = useMutation(api.landOwners.remove);

  const displayOwners = searchQuery ? searchResults ?? [] : owners ?? [];

  const handleDelete = async (id: Id<"landOwners">) => {
    if (!confirm("Delete this owner? This will not delete their parcels.")) return;
    try {
      await removeMutation({ id });
      toast.success("Owner deleted");
    } catch {
      toast.error("Failed to delete owner");
    }
  };

  if (showForm) {
    return (
      <OwnerForm
        onSuccess={() => {
          setShowForm(false);
          toast.success("Owner registered successfully!");
        }}
        onCancel={() => setShowForm(false)}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Land Owners</h2>
          <p className="text-sm text-gray-500">{displayOwners.length} registered owners</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
        >
          <span>+</span> Register Owner
        </button>
      </div>

      <div className="bg-white rounded-xl border p-4">
        <input
          type="text"
          placeholder="🔍 Search by owner name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full sm:w-80 px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      <div className="bg-white rounded-xl border overflow-hidden">
        {displayOwners.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">👤</div>
            <p className="text-gray-500">No owners registered yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-emerald-50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Name</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Father's Name</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Aadhaar No.</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Phone</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">District</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Owner Type</th>
                  <th className="text-left px-4 py-3 text-emerald-800 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayOwners.map((owner) => (
                  <tr key={owner._id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 font-semibold text-gray-800">{owner.name}</td>
                    <td className="px-4 py-3 text-gray-600">{owner.fatherName}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{owner.aadhaarNumber}</td>
                    <td className="px-4 py-3 text-gray-600">{owner.phone}</td>
                    <td className="px-4 py-3 text-gray-600">{owner.district}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        owner.ownerType === "Individual"
                          ? "bg-blue-100 text-blue-800"
                          : owner.ownerType === "Government"
                          ? "bg-purple-100 text-purple-800"
                          : "bg-orange-100 text-orange-800"
                      }`}>
                        {owner.ownerType}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleDelete(owner._id)}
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
