// UserSidebar.js
import {
  LayoutDashboard,
  LogOut,
  ShoppingCart,
  ClipboardList,
  User,
  History,
  Headphones,
  X,
  Settings,
  ChevronDown,
  Clock,
  Radio,
  CheckCircle,
  ArrowRightLeft,
  Wallet,
  Users,
  Gift,
  Menu
} from "lucide-react";

import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

export default function UserSidebar({ collapsed, open, toggleSidebar }) {
  const [openMenu, setOpenMenu] = useState(null);
  const navigate = useNavigate();

  const currentUser = JSON.parse(localStorage.getItem('user'));
  console.log("currentUser",currentUser);

  const menu = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/user/dashboard" },
    {
      name: "Buy Token",
      icon: ShoppingCart,
      path: "/user/tokens/live",
      children: [
        { name: "Upcoming Tokens", path: "/user/tokens/upcoming", icon: Clock },
        { name: "Live Tokens", path: "/user/tokens/live", icon: Radio },
        { name: "Ended Tokens", path: "/user/tokens/ended", icon: CheckCircle }
      ]
    },
    { name: "Orders & Claims", icon: ClipboardList, path: "/user/Orders-Claims" },
    { name: "Balance", icon: Wallet, path: "/user/wallet" },
    { name: "Referral", icon: Users, path: "/referral" },
    { name: "Internal Transfer", icon: ArrowRightLeft, path: "/internal-transfer" },
    { name: "History", icon: History, path: "/user/history" },
    { name: "Settings", icon: Settings, path: "/user/setting" },
    { name: "Support", icon: Headphones, path: "/user/support" }
  ];

  const sidebarWidth = collapsed ? "w-20" : "w-64";

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside
        className={`fixed md:sticky top-0 z-50 h-screen
        bg-white dark:bg-gray-900
        text-gray-700 dark:text-gray-200
        shadow-xl
        transform transition-all duration-300 ease-in-out
        ${open ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        ${sidebarWidth}
        flex flex-col`}
      >
        {/* Header with Logo and Toggle */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">TF</span>
            </div>
            {!collapsed && (
              <span className="font-semibold text-lg text-gray-800 dark:text-white">
                TokenFlow
              </span>
            )}
          </div>
          {/* Mobile Close Button */}
          <button
            onClick={toggleSidebar}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* User Profile Section */}
        {!collapsed && (
          <div className="p-4 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                <User size={20} className="text-indigo-600 dark:text-indigo-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{currentUser?.user?.userName}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{currentUser?.user?.email}</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <div className="space-y-1">
            {menu.map((item, idx) => {
              const Icon = item.icon;

              // Dropdown Item
              if (item.children) {
                return (
                  <div key={idx}>
                    <button
                      onClick={() => {
                        if (!collapsed) {
                          setOpenMenu(openMenu === item.name ? null : item.name);
                        }
                        navigate(item.path);
                      }}
                      className={`w-full flex items-center ${
                        collapsed ? "justify-center" : "justify-between"
                      } px-3 py-2.5 rounded-lg
                      hover:bg-gray-100 dark:hover:bg-gray-800
                      transition-colors duration-200 group`}
                    >
                      <div className={`flex items-center ${collapsed ? "justify-center" : "gap-3"}`}>
                        <Icon
                          size={20}
                          className="text-gray-500 dark:text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors"
                        />
                        {!collapsed && (
                          <span className="text-sm font-medium">{item.name}</span>
                        )}
                      </div>

                      {!collapsed && (
                        <ChevronDown
                          size={16}
                          className={`text-gray-400 transition-transform duration-200 ${
                            openMenu === item.name ? "rotate-180" : ""
                          }`}
                        />
                      )}
                    </button>

                    {/* Submenu */}
                    {!collapsed && (
                      <div
                        className={`overflow-hidden transition-all duration-300 ${
                          openMenu === item.name ? "max-h-40 mt-1" : "max-h-0"
                        }`}
                      >
                        <div className="pl-9 pr-2 space-y-1">
                          {item.children.map((sub, i) => {
                            const SubIcon = sub.icon;
                            return (
                              <NavLink
                                key={i}
                                to={sub.path}
                                className={({ isActive }) =>
                                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                                    isActive
                                      ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-medium"
                                      : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                                  }`
                                }
                              >
                                <SubIcon size={16} className="text-gray-400" />
                                {sub.name}
                              </NavLink>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              // Normal Item
              return (
                <NavLink
                  key={idx}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center ${
                      collapsed ? "justify-center" : "gap-3"
                    } px-3 py-2.5 rounded-lg transition-colors duration-200 group
                    ${
                      isActive
                        ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400"
                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                    }`
                  }
                >
                  <Icon
                    size={20}
                    className={`transition-colors ${
                      collapsed ? "mx-auto" : ""
                    } ${
                      item.path.includes("active")
                        ? "text-indigo-600 dark:text-indigo-400"
                        : "text-gray-500 dark:text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
                    }`}
                  />
                  {!collapsed && (
                    <span className="text-sm font-medium">{item.name}</span>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-gray-100 dark:border-gray-800">
          <button
            className={`w-full flex items-center ${
              collapsed ? "justify-center" : "gap-3"
            } px-3 py-2.5 rounded-lg
            text-red-600 dark:text-red-400
            hover:bg-red-50 dark:hover:bg-red-500/10
            transition-colors duration-200 group`}
          >
            <LogOut
              size={20}
              className="text-red-500 dark:text-red-400 group-hover:scale-105 transition-transform"
            />
            {!collapsed && (
              <span className="text-sm font-medium">Logout</span>
            )}
          </button>

          {/* Version Text - Only when expanded */}
          {!collapsed && (
            <div className="mt-4 px-3">
              <p className="text-xs text-gray-400">v2.0.0</p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}