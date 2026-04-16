import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";

interface Props {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function ParcelForm({ onSuccess, onCancel }: Props) {
  const owners = useQuery(api.landOwners.list);
  const createParcel = useMutation(api.landParcels.create);

  const [form, setForm] = useState({
    parcelId: `PRC-${Date.now().toString().slice(-8)}`,
    surveyNumber: "",
    district: "",
    taluka: "",
    village: "",
    area: "",
    areaUnit: "Acres",
    landType: "Agricultural",
    landUse: "Farming",
    status: "Active",
    ownerId: "" as Id<"landOwners"> | "",
    registrationDate: new Date().toISOString().split("T")[0],
    marketValue: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.ownerId) {
      toast.error("Please select an owner. Add an owner first if needed.");
      return;
    }
    setLoading(true);
    try {
      await createParcel({
        parcelId: form.parcelId,
        surveyNumber: form.surveyNumber,
        district: form.district,
        taluka: form.taluka,
        village: form.village,
        area: parseFloat(form.area),
        areaUnit: form.areaUnit,
        landType: form.landType,
        landUse: form.landUse,
        status: form.status,
        ownerId: form.ownerId as Id<"landOwners">,
        registrationDate: form.registrationDate,
        marketValue: parseFloat(form.marketValue),
        description: form.description || undefined,
      });
      onSuccess();
    } catch (err) {
      toast.error("Failed to add parcel");
    } finally {
      setLoading(false);
    }
  };

  const set = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="bg-white rounded-xl border">
      <div className="p-5 border-b flex items-center gap-3">
        <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">← Back</button>
        <h2 className="text-lg font-bold text-gray-800">Add New Land Parcel</h2>
      </div>
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Parcel ID" required>
            <input value={form.parcelId} onChange={(e) => set("parcelId", e.target.value)}
              className="form-input" required />
          </FormField>
          <FormField label="Survey Number" required>
            <input value={form.surveyNumber} onChange={(e) => set("surveyNumber", e.target.value)}
              placeholder="e.g. SRV/2024/001" className="form-input" required />
          </FormField>
          <FormField label="District" required>
            <select value={form.district} onChange={(e) => set("district", e.target.value)}
              className="form-input" required>
              <option value="">Select District</option>
              {["Mumbai", "Pune", "Nashik", "Nagpur", "Aurangabad", "Thane", "Kolhapur", "Solapur", "Satara"].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Taluka" required>
            <input value={form.taluka} onChange={(e) => set("taluka", e.target.value)}
              placeholder="Enter taluka" className="form-input" required />
          </FormField>
          <FormField label="Village" required>
            <input value={form.village} onChange={(e) => set("village", e.target.value)}
              placeholder="Enter village name" className="form-input" required />
          </FormField>
          <FormField label="Area" required>
            <div className="flex gap-2">
              <input type="number" value={form.area} onChange={(e) => set("area", e.target.value)}
                placeholder="0.00" className="form-input flex-1" required min="0" step="0.01" />
              <select value={form.areaUnit} onChange={(e) => set("areaUnit", e.target.value)}
                className="form-input w-28">
                {["Acres", "Hectares", "Sq. Meters", "Guntha"].map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
          </FormField>
          <FormField label="Land Type" required>
            <select value={form.landType} onChange={(e) => set("landType", e.target.value)}
              className="form-input" required>
              {["Agricultural", "Residential", "Commercial", "Industrial", "Forest", "Wasteland"].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Land Use" required>
            <select value={form.landUse} onChange={(e) => set("landUse", e.target.value)}
              className="form-input" required>
              {["Farming", "Housing", "Office", "Factory", "Plantation", "Vacant"].map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Owner" required>
            <select value={form.ownerId} onChange={(e) => set("ownerId", e.target.value)}
              className="form-input" required>
              <option value="">Select Owner</option>
              {owners?.map((o) => (
                <option key={o._id} value={o._id}>{o.name} — {o.aadhaarNumber}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Status" required>
            <select value={form.status} onChange={(e) => set("status", e.target.value)}
              className="form-input" required>
              {["Active", "Disputed", "Mortgaged", "Transferred"].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Registration Date" required>
            <input type="date" value={form.registrationDate} onChange={(e) => set("registrationDate", e.target.value)}
              className="form-input" required />
          </FormField>
          <FormField label="Market Value (₹)" required>
            <input type="number" value={form.marketValue} onChange={(e) => set("marketValue", e.target.value)}
              placeholder="0" className="form-input" required min="0" />
          </FormField>
        </div>
        <FormField label="Description">
          <textarea value={form.description} onChange={(e) => set("description", e.target.value)}
            placeholder="Additional notes about this parcel..." className="form-input h-20 resize-none" />
        </FormField>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading}
            className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors">
            {loading ? "Saving..." : "Save Parcel"}
          </button>
          <button type="button" onClick={onCancel}
            className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

function FormField({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}
