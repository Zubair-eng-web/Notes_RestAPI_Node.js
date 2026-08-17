import React, { useState, useEffect, useCallback } from "react";
import { Navbar } from "./components/Navbar.tsx";
import { ApiTester } from "./components/ApiTester.tsx";
import { NotesManager } from "./components/NotesManager.tsx";
import { CodeExplorer } from "./components/CodeExplorer.tsx";

export default function App() {
  const [activeTab, setActiveTab] = useState<"tester" | "manager" | "code">("tester");
  const [serverStatus, setServerStatus] = useState<"online" | "checking" | "error">("checking");
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);
  const [isResetting, setIsResetting] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const checkServerHealth = useCallback(async () => {
    try {
      const res = await fetch("/api/health");
      if (res.ok) {
        setServerStatus("online");
      } else {
        setServerStatus("error");
      }
    } catch {
      setServerStatus("error");
    }
  }, []);

  useEffect(() => {
    checkServerHealth();
    const interval = setInterval(checkServerHealth, 10000);
    return () => clearInterval(interval);
  }, [checkServerHealth]);

  const handleResetData = async () => {
    setIsResetting(true);
    try {
      const res = await fetch("/api/notes/reset", {
        method: "POST"
      });
      if (res.ok) {
        setRefreshTrigger((prev) => prev + 1);
        showToast("Seed data reset successfully!");
      }
    } catch (err: any) {
      showToast("Error resetting data: " + err.message);
    } finally {
      setIsResetting(false);
    }
  };

  const handleDataChanged = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 border border-slate-700 text-slate-100 px-4 py-2.5 rounded-xl shadow-xl font-medium text-xs flex items-center space-x-2 animate-in fade-in slide-in-from-bottom-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        serverStatus={serverStatus}
        onResetData={handleResetData}
        isResetting={isResetting}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "tester" && (
          <ApiTester onDataChanged={handleDataChanged} />
        )}

        {activeTab === "manager" && (
          <NotesManager
            onApiTriggered={handleDataChanged}
            refreshTrigger={refreshTrigger}
          />
        )}

        {activeTab === "code" && (
          <CodeExplorer />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>DevSynt Rise Internship — Week 3 Assignment: Build Your First API</span>
          <span>Node.js • Express.js • REST Architecture • In-Memory Storage</span>
        </div>
      </footer>
    </div>
  );
}
