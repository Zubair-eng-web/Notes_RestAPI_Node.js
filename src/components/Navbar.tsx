import React from "react";
import { Server, Activity, Terminal, Layers, BookOpen, RotateCcw } from "lucide-react";

interface NavbarProps {
  activeTab: "tester" | "manager" | "code";
  setActiveTab: (tab: "tester" | "manager" | "code") => void;
  serverStatus: "online" | "checking" | "error";
  onResetData: () => void;
  isResetting: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  serverStatus,
  onResetData,
  isResetting
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-mono font-bold text-lg shadow-sm">
              <Server className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-slate-100 text-lg tracking-tight">Notes REST API</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-800 font-medium">
                  DevSynt Rise Week 3
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Node.js • Express.js • Full CRUD • Middleware Validation
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center space-x-1 sm:space-x-2">
            <button
              id="nav-tab-tester"
              onClick={() => setActiveTab("tester")}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === "tester"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-300 hover:text-white hover:bg-slate-800/80"
              }`}
            >
              <Terminal className="w-4 h-4" />
              <span>API Client & Tester</span>
            </button>

            <button
              id="nav-tab-manager"
              onClick={() => setActiveTab("manager")}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === "manager"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-300 hover:text-white hover:bg-slate-800/80"
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Notes Dashboard</span>
            </button>

            <button
              id="nav-tab-code"
              onClick={() => setActiveTab("code")}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === "code"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-300 hover:text-white hover:bg-slate-800/80"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span className="hidden md:inline">Project Files & Docs</span>
              <span className="md:hidden">Docs</span>
            </button>
          </div>

          {/* Server status pill & reset seed button */}
          <div className="flex items-center space-x-3">
            <div className="hidden lg:flex items-center space-x-2 px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700/60 text-xs">
              <Activity
                className={`w-3.5 h-3.5 ${
                  serverStatus === "online"
                    ? "text-emerald-400 animate-pulse"
                    : serverStatus === "checking"
                    ? "text-amber-400"
                    : "text-rose-400"
                }`}
              />
              <span className="text-slate-300">
                {serverStatus === "online" ? "Server: 3000 Active" : "Connecting..."}
              </span>
            </div>

            <button
              id="btn-reset-seed"
              onClick={onResetData}
              disabled={isResetting}
              title="Reset notes data to initial state"
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700 transition"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Reset Seed</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
