import React, { useState } from "react";
import {
  ConfigProvider,
  Layout,
  Menu,
  Avatar,
  Dropdown,
  Space,
  Button,
} from "antd";
import {
  LogoutOutlined,
  UserOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
} from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { logout } from "../store/slices/authSlice";
import { menuItems } from "../constants/menu.constant";
import ChatAI from "../components/ChatAI";
import { useWindowSize } from "../hooks/useWindowSize";

const { Header, Content, Sider } = Layout;

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { width } = useWindowSize();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const userMenuItems = [
    {
      key: "profile",
      label: "My Profile",
      icon: <UserOutlined />,
      onClick: () => navigate("/profile"),
    },
    {
      type: "divider" as const,
    },
    {
      key: "logout",
      label: "Logout",
      icon: <LogoutOutlined />,
      danger: true,
      onClick: handleLogout,
    },
  ];

  // Filter menu items based on user role
  const filteredMenuItems = menuItems.filter((item) => {
    if (!item.roles || !user) return true;
    return item.roles.includes(user.role);
  });

  const antMenuItems = filteredMenuItems.map((item) => ({
    key: item.path,
    icon: React.createElement(item.icon, { className: "text-lg" }),
    label: item.label,
    onClick: () => {
      navigate(item.path);
      if (width <= 991) {
        setCollapsed(true);
      }
    },
  }));

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#ff8928",
          borderRadius: 8,
          fontFamily: "Inter, sans-serif",
        },
        components: {
          Layout: {
            siderBg: "#002855",
            headerBg: "rgba(255, 255, 255, 0.9)",
          },
          Menu: {
            darkItemBg: "#002855",
            darkItemSelectedBg: "rgba(255, 255, 255, 0.1)",
            darkItemSelectedColor: "#ffffff",
            darkItemColor: "rgba(255, 255, 255, 0.65)",
            itemHeight: 50,
          },
        },
      }}
    >
      <Layout className="min-h-screen">
        {/* SideNavBar */}
        <Sider
          breakpoint="lg"
          collapsedWidth="0"
          collapsible
          collapsed={collapsed}
          onCollapse={(value) => setCollapsed(value)}
          width={280}
          className="!fixed !left-0 !top-0 !h-full !z-50 !bg-[#002855] !border-r !border-slate-200"
        >
          <div className="py-8 px-6 mb-10 flex items-center gap-3">
            <div className="w-10 h-10 bg-[#ff8928] rounded-lg flex items-center justify-center flex-shrink-0">
              <span
                className="material-symbols-outlined text-white text-2xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                school
              </span>
            </div>
            {!collapsed && (
              <div>
                <h1 className="text-xl font-bold text-white tracking-tight font-lexend leading-none">
                  Apollo English
                </h1>
                <p className="text-[10px] text-blue-200 font-inter uppercase tracking-widest mt-1">
                  Training Management
                </p>
              </div>
            )}
          </div>

          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[location.pathname]}
            className="border-none !bg-transparent custom-side-menu"
            items={antMenuItems}
          />
        </Sider>

        <Layout className="main-layout-container">
          {/* TopAppBar */}
          <Header className="top-app-bar !fixed !top-0 !right-0 !h-16 !backdrop-blur-md !border-b !border-slate-200 !shadow-sm !flex !items-center !justify-between !px-4 sm:!px-8 !z-40">
            <div className="flex items-center gap-4">
              <Button
                type="text"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
                className="lg:!hidden"
              />
            </div>

            <div className="flex items-center gap-3 sm:gap-6">
              <Dropdown
                menu={{ items: userMenuItems }}
                placement="bottomRight"
                arrow
              >
                <Space className="cursor-pointer group">
                  <div className="text-right hidden lg:flex flex-col items-end gap-1">
                    <p className="text-sm font-bold text-[#002855] leading-tight font-inter">
                      {user?.name || "Admin Portal"}
                    </p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-tighter !leading-none font-inter">
                      {user?.role === "admin"
                        ? "Center Manager"
                        : user?.role || "Staff"}
                    </p>
                  </div>
                  <Avatar
                    size={36}
                    src={
                      user?.avatar ||
                      "https://lh3.googleusercontent.com/aida-public/AB6AXuDFJ-XxpRTe-mng7NuRhs-woehn3dMew0gVe7yNSmBMeEixrkjQsdcSesFWp7yoRLcpPfn5RAsMZpk5adzHmJEXlksvgmqc_nyOGLSSm6agBFyrdEVhE1nvQzKGcf8BmikRIIZuSSYuQtmhwuwN0FDcnyjJ_D6NSCkyMybBalz8M6LO3Gjyh3RWhL1VgE1tOwsBPIwmDvJooxIdFBE9RjT9iPdFeHkQOFgyydME_CnNEKZT5WERdJ9OGsCaXTviR5YqZfG8-KGgcdkH"
                    }
                    className="!border-2 !border-slate-100 group-hover:!border-[#ff8928] !transition-all"
                  />
                </Space>
              </Dropdown>
            </div>
          </Header>

          {/* Main Content Area */}
          <Content className="pt-20 sm:pt-24 p-2 sm:px-8 sm:pb-12 min-h-screen bg-[#f8f9ff]">
            {children}
          </Content>
        </Layout>
        <ChatAI />
      </Layout>

      <style>{`
        .main-layout-container {
          margin-left: ${collapsed ? "0" : "280px"};
          transition: all 0.2s;
          min-height: 100vh;
        }
        .top-app-bar {
          width: calc(100% - ${collapsed ? "0" : "280px"});
          transition: all 0.2s;
        }

        @media (max-width: 991px) {
          .main-layout-container {
            margin-left: 0 !important;
          }
          .top-app-bar {
            width: 100% !important;
          }
        }

        .custom-side-menu .ant-menu-item-selected {
          border-left: 4px solid #ff8928 !important;
          border-radius: 0 !important;
          margin-top: 0 !important;
          margin-bottom: 0 !important;
          background: rgba(255, 137, 40, 0.1) !important;
        }
        .custom-side-menu .ant-menu-item {
          border-radius: 0 !important;
          margin-top: 0 !important;
          margin-bottom: 4px !important;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default MainLayout;
