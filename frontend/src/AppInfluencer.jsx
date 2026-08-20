import Navbar from "@components/Navbar";
import Sidebar from "@components/Sidebar";
import React from "react";
import { Outlet, useSearchParams } from "react-router";

const AppInfluencer = () => {
  const [searchParams] = useSearchParams();
  const msg = searchParams.get("msg");
  return (
    <div className="flex h-screen bg-white text-slate-900">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        <Navbar />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {msg && (
            <div className="bg-blue-500 text-white p-4 rounded-md">{msg}</div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppInfluencer;
