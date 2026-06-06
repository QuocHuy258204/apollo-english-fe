import React from "react";
import { ConfigProvider } from "antd";

interface LoginLayoutProps {
  children: React.ReactNode;
}

const LoginLayout: React.FC<LoginLayoutProps> = ({ children }) => {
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
      <main className="min-h-screen w-full flex flex-col md:flex-row bg-surface-container-lowest">
        {/* Left Section: Visual & Welcoming */}
        <section className="hidden md:flex relative w-1/2 bg-primary-container items-center justify-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img
              alt="Students learning together"
              className="w-full h-full object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCjsWqD63bNU7RY6ariMZ_65xqLdEPUa0qnTL0k-U96kh0bnM4udOiBOYwpNU0-7oWJ7Tp1WZ8AuPonFdUzk2h_E2jCue0citwz7JcqQBqTyMeu7z9VOHIhF-nF3JowOSdnG6QuiDmRcBgbcqKjyvAqsuljnpKSiodk9frVSRlbRpXobvYKZgGB0tS1qAO3EsDOWkooRoISiQQW4WUNbes7HBy80T0_bNEwsXKu4LS5TM3f6oW5qa7xm5HYChkS1BnUWznPo4EGF37t"
            />
            <div className="absolute inset-0 bg-[#001430]/65 backdrop-blur-[8px]"></div>
          </div>
          <div className="relative z-10 px-12 max-w-lg text-white">
            <div className="mb-6 inline-flex items-center gap-2 px-3 py-1 bg-[#ff8928]/20 border border-[#ff8928]/30 rounded-full">
              <span
                className="material-symbols-outlined text-[#ff8928] text-sm"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                stars
              </span>
              <span className="text-[12px] font-semibold uppercase tracking-widest text-[#ffdcc6]">
                Premium Learning
              </span>
            </div>
            <h1 className="text-[36px] font-bold mb-4 leading-tight font-lexend">
              Welcome to Apollo English
            </h1>
            <p className="text-[18px] text-[#cbdbf5]/90 mb-8 font-inter">
              Empowering your educational journey with the Training Management
              System. Access your programs, monitor student progress, and manage
              your academic success.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <span className="material-symbols-outlined text-[#ff8928] mb-1">
                  school
                </span>
                <p className="text-[14px] font-semibold text-white">
                  Top-tier Programs
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <span className="material-symbols-outlined text-[#ff8928] mb-1">
                  trending_up
                </span>
                <p className="text-[14px] font-semibold text-white">
                  Progress Tracking
                </p>
              </div>
            </div>
          </div>
          <div className="absolute bottom-6 left-6">
            <p className="text-[12px] text-[#cbdbf5]/60">
              © 2026 Apollo English Training Management System.
            </p>
          </div>
        </section>

        {/* Right Section: Form Container */}
        <section className="w-full md:w-1/2 min-h-screen flex items-center justify-center px-6">
          {children}
        </section>
      </main>
    </ConfigProvider>
  );
};

export default LoginLayout;
