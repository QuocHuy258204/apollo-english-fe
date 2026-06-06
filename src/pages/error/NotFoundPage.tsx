import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "antd";
import {
  DashboardOutlined,
  QuestionCircleOutlined,
  WarningOutlined,
} from "@ant-design/icons";

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-surface-bright text-on-background min-h-screen flex flex-col items-center justify-center p-6 font-inter relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 p-8 z-20">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary-container rounded-lg flex items-center justify-center text-white font-bold text-xl">
            A
          </div>
          <span className="text-xl font-bold text-primary-container tracking-tight font-lexend">
            Apollo TMS
          </span>
        </div>
      </div>

      <div className="max-w-4xl w-full flex flex-col items-center text-center space-y-8 relative z-10">
        <div className="relative w-full flex justify-center items-center">
          <div className="absolute inset-0 flex justify-center items-center opacity-10">
            <span className="font-lexend text-[240px] leading-none tracking-tighter text-on-primary-container pointer-events-none select-none">
              404
            </span>
          </div>
          <div className="relative z-10 w-full max-w-lg aspect-video rounded-xl overflow-hidden shadow-2xl border border-outline-variant bg-white">
            <img
              alt="Friendly professional educator"
              className="w-full h-full object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBxGYJ1_LG63KvkazchtqBivWU7S_9VhaNH8NF9mqmW6mvIfrg1W-0pzvBQBsd5sVUHRaz8x6Iw4TCmzPo3UFzbGz17CtyuSATbVHAIu_QmPxrldvehBW-00iWSDmiEJ5KPV13gJ3p71XnzDbqyZOMNO2GWpkK-pGYt3lxxpAxoTnlZG0Q5pmXRE-Rt-zloSHdT4_J4lzYqSuOzoZQT3Gk_278lFPFjVn56lnl0KcXt1ZL0bcXKzcjoMBMGHH59nMERqknehM8mG87o"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary-container/40 to-transparent"></div>
          </div>
        </div>

        <div className="space-y-4 max-w-xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#ffdcc6] text-[#723600] font-semibold text-[14px]">
            <WarningOutlined />
            Error Encountered
          </div>
          <h1 className="text-[36px] font-bold text-primary-container font-lexend">
            Page Not Found
          </h1>
          <p className="text-[16px] text-on-surface-variant leading-relaxed">
            We're sorry, but it looks like the page you are looking for has been
            relocated to a new classroom or no longer exists in our system.
            Let's get you back to the right path.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Button
            type="primary"
            size="large"
            icon={<DashboardOutlined />}
            onClick={() => navigate("/dashboard")}
            className="!h-[56px] !px-8 !bg-primary-container !text-white !font-bold !rounded-lg !border-none !shadow-md hover:!brightness-110 active:!scale-95 transition-all flex items-center justify-center gap-2"
          >
            Back to Dashboard
          </Button>
          <Button
            size="large"
            icon={<QuestionCircleOutlined />}
            className="!h-[56px] !px-8 !border-2 !border-primary-container !text-primary-container !font-bold !rounded-lg hover:!bg-surface-container transition-all flex items-center justify-center gap-2"
          >
            Contact Support
          </Button>
        </div>

        <div className="pt-8 flex items-center gap-4 text-on-surface-variant/60">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">school</span>
            <span className="text-[12px] font-semibold uppercase tracking-wider">
              Apollo English Training
            </span>
          </div>
          <div className="w-1 h-1 rounded-full bg-outline-variant"></div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">
              verified_user
            </span>
            <span className="text-[12px] font-semibold uppercase tracking-wider">
              Apollo TMS Secure
            </span>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 right-0 p-8 hidden md:block">
        <div className="p-4 bg-white border border-outline-variant shadow-sm rounded-xl flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider">
            All training servers operational
          </span>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
