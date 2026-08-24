import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { Tooltip } from "antd";
import {
  DashboardOutlined,
  CompassOutlined,
  TeamOutlined,
  FileTextOutlined,
  WalletOutlined,
  SettingOutlined,
  PlusCircleOutlined,
  FundProjectionScreenOutlined,
  ShopOutlined,
  IdcardOutlined,
  UsergroupAddOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  AppstoreOutlined,
} from "@ant-design/icons";
import useAuthStore from "@stores/authStore";

// Navigation definition configured per role
const ROLE_CONFIGS = {
  influencer: {
    badgeText: "Influencer",
    badgeClass: "bg-rose-50/80 text-rose-700 border-rose-200/70 shadow-2xs",
    dotClass: "bg-rose-500",
    sections: [
      {
        title: "Overview",
        items: [
          {
            label: "Dashboard",
            path: "/influencer",
          },
          {
            label: "Explore Campaigns",
            path: "/influencer/campaigns",
          },
          {
            label: "My Applications",
            path: "/influencer/applications",
          },
          {
            label: "Collaborations",
            path: "/influencer/collaborations",
          },
          {
            label: "My Earnings",
            path: "/influencer/payments",
          },
        ],
      },
      {
        title: "Account",
        items: [
          {
            label: "Profile Showcase",
            path: "/influencer/profile",
          },
          {
            label: "Account Settings",
            path: "/influencer/settings",
          },
        ],
      },
    ],
  },
  brand: {
    badgeText: "Brand Portal",
    badgeClass: "bg-red-50/80 text-red-700 border-red-200/70 shadow-2xs",
    dotClass: "bg-red-600",
    sections: [
      {
        title: "Overview",
        items: [
          {
            label: "Dashboard",
            path: "/brand",
          },
          {
            label: "Discover Creators",
            path: "/brand/influencers",
          },
          {
            label: "Campaign Hub",
            path: "/brand/my-campaign",
          },
          {
            label: "New Campaign",
            path: "/brand/create-campaign",
          },
          {
            label: "Review Applications",
            path: "/brand/applications",
          },
          {
            label: "Manage Collaborations",
            path: "/brand/collaborations",
          },
          {
            label: "Billing & Escrow",
            path: "/brand/payments",
          },
        ],
      },
      {
        title: "Account",
        items: [
          {
            label: "Brand Profile",
            path: "/brand/profile",
          },
          {
            label: "Account Settings",
            path: "/brand/settings",
          },
        ],
      },
    ],
  },
  admin: {
    badgeText: "Platform Admin",
    badgeClass:
      "bg-purple-50/80 text-purple-700 border-purple-200/70 shadow-2xs",
    dotClass: "bg-purple-600",
    sections: [
      {
        title: "Platform Core",
        items: [
          {
            label: "Dashboard",
            path: "/admin",
          },
          {
            label: "Creator Directory",
            path: "/admin/influencers",
          },
          {
            label: "Brand Partners",
            path: "/admin/brands",
          },
          {
            label: "Campaign Oversight",
            path: "/admin/campaigns",
          },
          {
            label: "Dispute & Collabs",
            path: "/admin/collaborations",
          },
          {
            label: "Financial Center",
            path: "/admin/payments",
          },
        ],
      },
      {
        title: "Administration",
        items: [
          {
            label: "System Settings",
            path: "/admin/settings",
          },
        ],
      },
    ],
  },
};

const getItemIcon = (path) => {
  const iconMap = {
    "/influencer": <DashboardOutlined className="text-[17px]" />,
    "/influencer/campaigns": <CompassOutlined className="text-[17px]" />,
    "/influencer/applications": <FileTextOutlined className="text-[17px]" />,
    "/influencer/collaborations": <TeamOutlined className="text-[17px]" />,
    "/influencer/payments": <WalletOutlined className="text-[17px]" />,
    "/influencer/profile": <IdcardOutlined className="text-[17px]" />,
    "/influencer/settings": <SettingOutlined className="text-[17px]" />,

    "/brand": <DashboardOutlined className="text-[17px]" />,
    "/brand/influencers": <CompassOutlined className="text-[17px]" />,
    "/brand/my-campaign": (
      <FundProjectionScreenOutlined className="text-[17px]" />
    ),
    "/brand/create-campaign": <PlusCircleOutlined className="text-[17px]" />,
    "/brand/applications": <FileTextOutlined className="text-[17px]" />,
    "/brand/collaborations": <TeamOutlined className="text-[17px]" />,
    "/brand/payments": <WalletOutlined className="text-[17px]" />,
    "/brand/profile": <ShopOutlined className="text-[17px]" />,
    "/brand/settings": <SettingOutlined className="text-[17px]" />,

    "/admin": <DashboardOutlined className="text-[17px]" />,
    "/admin/influencers": <TeamOutlined className="text-[17px]" />,
    "/admin/brands": <ShopOutlined className="text-[17px]" />,
    "/admin/campaigns": (
      <FundProjectionScreenOutlined className="text-[17px]" />
    ),
    "/admin/collaborations": <UsergroupAddOutlined className="text-[17px]" />,
    "/admin/payments": <WalletOutlined className="text-[17px]" />,
    "/admin/settings": <SettingOutlined className="text-[17px]" />,
  };

  return iconMap[path] || <AppstoreOutlined className="text-[17px]" />;
};

const Sidebar = () => {
  const { role } = useAuthStore();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  // Safe fallback to influencer if role is undefined or not matched
  const config = ROLE_CONFIGS[role] || ROLE_CONFIGS.influencer;

  return (
    <aside
      className={`relative flex flex-col h-screen bg-white/95 backdrop-blur-md border-r border-slate-200/80 transition-all duration-300 ease-in-out z-30 select-none shadow-[1px_0_10px_rgba(0,0,0,0.02)] ${
        collapsed ? "w-[72px]" : "w-64"
      }`}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-center px-3  shrink-0">
        <div
          onClick={() => navigate("/")}
          className="flex items-center justify-center w-full h-full cursor-pointer group select-none"
        >
          <img
            src="/icon.png"
            alt="MADOSE Media"
            className={`${
              collapsed ? "h-7 max-w-[40px] object-contain" : "h-18 "
            } w-full transition-all duration-200 group-hover:scale-[1.02]`}
          />
        </div>
      </div>

      {/* Role Pill Banner */}
      <div className="px-3 pt-3 pb-1 shrink-0">
        {!collapsed ? (
          <div
            className={`flex items-center justify-between px-3 py-1.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${config.badgeClass}`}
          >
            <span className="truncate">{config.badgeText}</span>
            <span
              className={`w-2 h-2 rounded-full animate-pulse ${config.dotClass || "bg-red-500"} shrink-0`}
            />
          </div>
        ) : (
          <Tooltip
            title={config.badgeText}
            placement="right"
            arrow={{ pointAtCenter: true }}
          >
            <div className="flex items-center justify-center py-1 cursor-default">
              <span
                className={`w-2.5 h-2.5 rounded-full ${config.dotClass || "bg-red-500"} ring-4 ring-rose-50`}
              />
            </div>
          </Tooltip>
        )}
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-2 space-y-5 scrollbar-thin scrollbar-thumb-slate-200/80 scrollbar-track-transparent hover:scrollbar-thumb-slate-300 transition-colors">
        {config.sections.map((section, idx) => (
          <div key={idx} className="space-y-1">
            {!collapsed && section.title && (
              <h3 className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400/90 mb-1.5 select-none">
                {section.title}
              </h3>
            )}

            {collapsed && idx > 0 && (
              <div className="w-8 h-px bg-slate-100 mx-auto my-2" />
            )}

            <div className="space-y-1">
              {section.items.map((item) => {
                const icon = getItemIcon(item.path);

                return (
                  <Tooltip
                    key={item.path}
                    title={collapsed ? item.label : ""}
                    placement="right"
                    arrow={{ pointAtCenter: true }}
                    mouseEnterDelay={0.1}
                  >
                    <NavLink
                      to={item.path}
                      end={
                        item.path === "/influencer" ||
                        item.path === "/brand" ||
                        item.path === "/admin"
                      }
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) => {
                        const baseClass =
                          "group relative flex items-center rounded-xl text-sm font-medium transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-red-500/30 focus-visible:ring-offset-1 active:scale-[0.98]";

                        if (item.highlight) {
                          return isActive
                            ? `${baseClass} ${collapsed ? "justify-center px-0 py-2.5 w-11 mx-auto" : "gap-3 px-3 py-2.5"} bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md shadow-red-500/25 font-semibold`
                            : `${baseClass} ${collapsed ? "justify-center px-0 py-2.5 w-11 mx-auto" : "gap-3 px-3 py-2.5"} bg-red-50/80 text-red-600 hover:bg-red-100/90 border border-red-200/60 font-semibold`;
                        }

                        return isActive
                          ? `${baseClass} ${collapsed ? "justify-center px-0 py-2.5 w-11 mx-auto" : "gap-3 px-3 py-2.5"} bg-red-50/90 text-red-600 font-semibold border border-red-100/70 shadow-2xs`
                          : `${baseClass} ${collapsed ? "justify-center px-0 py-2.5 w-11 mx-auto" : "gap-3 px-3 py-2.5"} text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-transparent hover:translate-x-0.5`;
                      }}
                    >
                      {({ isActive }) => (
                        <>
                          {/* Active Left Accent Pill Indicator */}
                          {isActive && !item.highlight && (
                            <span
                              className={`absolute ${
                                collapsed ? "left-0" : "left-0"
                              } top-1/2 -translate-y-1/2 w-1 h-5 bg-red-600 rounded-r-full shadow-xs shadow-red-500/50`}
                            />
                          )}

                          {/* Navigation Icon */}
                          <span
                            className={`shrink-0 flex items-center justify-center transition-colors duration-150 ${
                              isActive
                                ? item.highlight
                                  ? "text-white"
                                  : "text-red-600"
                                : "text-slate-400 group-hover:text-slate-700"
                            }`}
                          >
                            {icon}
                          </span>

                          {/* Label */}
                          {!collapsed && (
                            <div className="flex items-center justify-between flex-1 min-w-0">
                              <span className="truncate tracking-tight">
                                {item.label}
                              </span>
                            </div>
                          )}
                        </>
                      )}
                    </NavLink>
                  </Tooltip>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Footer / Collapse Toggle */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/40 shrink-0">
        <Tooltip
          title={collapsed ? "Expand sidebar (⌥B)" : ""}
          placement="right"
          arrow={{ pointAtCenter: true }}
          mouseEnterDelay={0.15}
        >
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`w-full flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 active:bg-slate-200/80 transition-all duration-150 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-slate-400/30 ${
              collapsed ? "h-10 px-0" : "h-10 px-3 justify-between"
            }`}
          >
            {collapsed ? (
              <MenuUnfoldOutlined className="text-base" />
            ) : (
              <>
                <div className="flex items-center gap-2.5 text-xs font-medium tracking-tight">
                  <MenuFoldOutlined className="text-base text-slate-400" />
                  <span>Collapse sidebar</span>
                </div>
                <kbd className="text-[10px] font-sans font-semibold text-slate-400 bg-white border border-slate-200/80 rounded px-1.5 py-0.5 shadow-2xs">
                  ⌥B
                </kbd>
              </>
            )}
          </button>
        </Tooltip>
      </div>
    </aside>
  );
};

export default Sidebar;
