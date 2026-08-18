import Navbar from "@components/Navbar";
import Sidebar from "@components/Sidebar";
import React from "react";
import { Outlet } from "react-router";

const AppAdmin = () => {
  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Navbar */}
        <Navbar />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-slate-50/70 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppAdmin;
