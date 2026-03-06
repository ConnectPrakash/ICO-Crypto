import React, { useState } from "react";
import AdminSidebar from "../AdminSidebar";
import AdminHeader from "../AdminHeader";


const AdminLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSidebar = () =>{
    console.log("sidebarOpen",sidebarOpen)
    setSidebarOpen(!sidebarOpen);
  }
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <AdminSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main content */}
      <div className="w-full flex flex-col">
        <AdminHeader onSidebarToggle={handleSidebar} />

        <main className="flex-1 overflow-auto bg-gray-50 p-3">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;
