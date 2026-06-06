import React from "react";
import { ConfigProvider } from "antd";

interface AuthLayoutProps {
  children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#002855",
          borderRadius: 8,
          fontFamily: "Inter, sans-serif",
        },
        components: {
          Button: {
            boxShadow: "none",
            boxShadowSecondary: "none",
            controlOutline: "none",
            lineWidth: 0,
          },
        },
      }}
    >
      <main className="min-h-screen flex flex-col font-inter text-on-background bg-surface-container-lowest relative overflow-hidden">
        {/* Subtle Decorative Background Elements */}
        <div className="absolute top-[-10%] right-[-5%] w-[400px] h-[400px] bg-surface-container-high rounded-full blur-3xl opacity-40"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-[350px] h-[350px] bg-primary-container/5 rounded-full blur-3xl opacity-30"></div>

        <div className="flex-grow flex items-center justify-center p-6 relative z-10">
          {children}
        </div>

        {/* Background Image Overlay */}
        <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
          <img
            alt=""
            className="w-full h-full object-cover grayscale"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCzpEZKPXDGHl3uAqW-A1k3FZmXodoGh_Lr-ZdMwcSjmhACmvgBb0CEcvfzYkZcq844KRIiWyRy8XgEi-7pOpjvVsYyKA2oERC13XwLfOZde25ESNkNaAXr1dYZPsugxonQHECCZ2LCrE-W6yHlK0iC2NR8FJK0D4ykh_qd9XjEABhtgA7qCwBlolf5P-l8p6gm6MEJPjMdXBle7yQX4-XtduyEEELQ8m9XQMVAxv3SISuCWvmRZOJ-zUSqNuGCExnZPO-mAm9Zvce4"
          />
        </div>

        {/* Footer Component */}
        <footer className="w-full border-t border-slate-200 bg-slate-50 relative z-10">
          <div className="w-full max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex flex-col items-center md:items-start gap-1">
              <span className="font-bold text-[#002855] text-sm font-lexend">
                Apollo English
              </span>
              <span className="text-[12px] text-slate-500">
                © 2026 Apollo English Training Management System. All rights reserved.
              </span>
            </div>
            <div className="flex gap-6">
              <a className="text-[12px] text-slate-500 hover:text-orange-500 transition-colors" href="#">
                Privacy Policy
              </a>
              <a className="text-[12px] text-slate-500 hover:text-orange-500 transition-colors" href="#">
                Terms of Service
              </a>
              <a className="text-[12px] text-slate-500 hover:text-orange-500 transition-colors" href="#">
                Support
              </a>
            </div>
          </div>
        </footer>
      </main>
    </ConfigProvider>
  );
};

export default AuthLayout;
