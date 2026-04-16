import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface Props {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function OwnerForm({ onSuccess, onCancel }: Props) {
  const createOwner = useMutation(api.landOwners.create);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    fatherName: "",
    aadhaarNumber: "",
    phone: "",
    email: "",
    address: "",
    district: "",
    state: "Maharashtra",
    pincode: "",
    ownerType: "Individual",
  });

  const set = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.aadhaarNumber.length !== 12) {
      toast.error("Aadhaar number must be 12 digits");
      return;
    }
    setLoading(true);
    try {
      await createOwner({
        name: form.name,
        fatherName: form.fatherName,
        aadhaarNumber: form.aadhaarNumber,
        phone: form.phone,
        email: form.email || undefined,
        address: form.address,
        district: form.district,
        state: form.state,
        pincode: form.pincode,
        ownerType: form.ownerType,
      });
      onSuccess();
    } catch {
      toast.error("Failed to register owner");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border">
      <div className="p-5 border-b flex items-center gap-3">
        <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">← Back</button>
        <h2 className="text-lg font-bold text-gray-800">Register New Owner</h2>
      </div>
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Full Name" required>
            <input value={form.name} onChange={(e) => set("name", e.target.value)}
              placeholder="Enter full name" className="form-input" required />
          </FormField>
          <FormField label="Father's Name" required>
            <input value={form.fatherName} onChange={(e) => set("fatherName", e.target.value)}
              placeholder="Enter father's name" className="form-input" required />
          </FormField>
          <FormField label="Aadhaar Number" required>
            <input value={form.aadhaarNumber} onChange={(e) => set("aadhaarNumber", e.target.value.replace(/\D/g, "").slice(0, 12))}
              placeholder="12-digit Aadhaar number" className="form-input font-mono" required maxLength={12} />
          </FormField>
          <FormField label="Phone Number" required>
            <input value={form.phone} onChange={(e) => set("phone", e.target.value)}
              placeholder="+91 XXXXX XXXXX" className="form-input" required />
          </FormField>
          <FormField label="Email Address">
            <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)}
              placeholder="email@example.com" className="form-input" />
          </FormField>
          <FormField label="Owner Type" required>
            <select value={form.ownerType} onChange={(e) => set("ownerType", e.target.value)}
              className="form-input" required>
              {["Individual", "Joint", "Government", "Trust", "Company"].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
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
          <FormField label="State" required>
            <input value={form.state} onChange={(e) => set("state", e.target.value)}
              className="form-input" required />
          </FormField>
          <FormField label="PIN Code" required>
            <input value={form.pincode} onChange={(e) => set("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="6-digit PIN code" className="form-input" required maxLength={6} />
          </FormField>
        </div>
        <FormField label="Full Address" required>
          <textarea value={form.address} onChange={(e) => set("address", e.target.value)}
            placeholder="Enter complete address..." className="form-input h-20 resize-none" required />
        </FormField>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading}
            className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors">
            {loading ? "Registering..." : "Register Owner"}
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
