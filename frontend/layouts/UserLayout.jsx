import React, { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import UserHeader from "../src/components/UserHeader";
import UserSidebar from "../src/components/UserSidebar";

function UserLayout() {
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);

  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleSidebar = () => {
    // If on mobile, toggle mobileOpen
    if (window.innerWidth < 768) {
      setMobileOpen((prev) => !prev);
    } else {
      // Desktop: toggle collapsed
      console.log("togglechange", collapsed)
      setCollapsed((prev) => !prev);
    }
  };

  const hideSidebar = location.pathname === "/";

  return (
    <div className="max-w-[1800px] w-full">
      {/* Header */}
      <UserHeader toggleSidebar={toggleSidebar} />

      <div className="flex min-h-screen bg-gradient-to-br from-indigo-50 to-white">
        {/* Sidebar */}
        {!hideSidebar && (
          <UserSidebar
            collapsed={collapsed}
            open={mobileOpen}
            toggleSidebar={() => setMobileOpen(false)} // close mobile sidebar on backdrop click
          />
        )}

        {/* Main content */}
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default UserLayout;
