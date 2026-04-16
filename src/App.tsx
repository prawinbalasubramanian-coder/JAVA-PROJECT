import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { useState } from "react";
import Dashboard from "./components/Dashboard";
import LandParcels from "./components/LandParcels";
import LandOwners from "./components/LandOwners";
import Transactions from "./components/Transactions";

type Tab = "dashboard" | "parcels" | "owners" | "transactions";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Authenticated>
        <AuthenticatedApp />
      </Authenticated>
      <Unauthenticated>
        <UnauthenticatedApp />
      </Unauthenticated>
      <Toaster richColors position="top-right" />
    </div>
  );
}

function AuthenticatedApp() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const loggedInUser = useQuery(api.auth.loggedInUser);

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "parcels", label: "Land Parcels", icon: "🗺️" },
    { id: "owners", label: "Owners", icon: "👤" },
    { id: "transactions", label: "Transactions", icon: "📋" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-emerald-800 to-emerald-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center text-xl">
              🏛️
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">Land Record Management System</h1>
              <p className="text-emerald-200 text-xs">Government of India — Digital Land Registry</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-emerald-200 hidden sm:block">
              {loggedInUser?.email}
            </span>
            <SignOutButton />
          </div>
        </div>
        {/* Nav Tabs */}
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-all flex items-center gap-2 ${
                  activeTab === tab.id
                    ? "bg-white text-emerald-800"
                    : "text-emerald-100 hover:bg-white/10"
                }`}
              >
                <span>{tab.icon}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        {activeTab === "dashboard" && <Dashboard onNavigate={setActiveTab} />}
        {activeTab === "parcels" && <LandParcels />}
        {activeTab === "owners" && <LandOwners />}
        {activeTab === "transactions" && <Transactions />}
      </main>

      <footer className="bg-white border-t text-center text-xs text-gray-400 py-3">
        Land Record Management System © 2024 — Powered by Digital India Initiative
      </footer>
    </div>
  );
}

function UnauthenticatedApp() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900">
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-white/10 rounded-2xl flex items-center justify-center text-4xl mx-auto mb-4">
              🏛️
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Land Record Management</h1>
            <p className="text-emerald-300 text-sm">Government Digital Land Registry Portal</p>
            <div className="mt-4 flex justify-center gap-4 text-xs text-emerald-400">
              <span>🔒 Secure</span>
              <span>📋 Transparent</span>
              <span>⚡ Real-time</span>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-6 text-center">Official Login</h2>
            <SignInForm />
          </div>
        </div>
      </div>
    </div>
  );
}
