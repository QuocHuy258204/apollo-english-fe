import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "antd";
import {
  DashboardOutlined,
  UserSwitchOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import { useAppSelector } from "../../store/hooks";

const AccessDeniedPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);

  return (
    <div className="antialiased font-inter text-on-surface bg-surface-bright min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-surface-container-high rounded-full blur-3xl opacity-50"></div>
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-primary-container/10 rounded-full blur-3xl opacity-40"></div>
      </div>

      {/* Main Content Canvas */}
      <main className="relative z-10 w-full max-w-2xl bg-white rounded-xl shadow-2xl p-12 border border-outline-variant/30 text-center">
        {/* Logo Brand Mark */}
        <div className="mb-8 flex justify-center">
          <div className="flex items-center gap-2 px-4 py-2 bg-primary-container rounded-lg shadow-sm">
            <span className="material-symbols-outlined text-white text-2xl">
              school
            </span>
            <span className="font-lexend text-white text-lg tracking-wide font-bold">
              Apollo English
            </span>
          </div>
        </div>

        {/* Error Illustration / Icon Container */}
        <div className="relative mb-8 flex justify-center">
          <div className="w-48 h-48 bg-surface-container-low rounded-full flex items-center justify-center relative">
            {/* Abstract Background Shape */}
            <div className="absolute inset-0 bg-gradient-to-tr from-secondary-container/20 to-transparent rounded-full"></div>
            {/* Iconic Lock */}
            <div className="bg-white p-6 rounded-2xl shadow-md border border-outline-variant/20 z-10 flex items-center justify-center">
              <span
                className="material-symbols-outlined text-[80px] text-primary-container"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                lock_person
              </span>
            </div>
            {/* Pulsing Rings (Static) */}
            <div className="absolute inset-[-10px] border border-secondary-container/30 rounded-full"></div>
            <div className="absolute inset-[-25px] border border-secondary-container/10 rounded-full"></div>
          </div>
        </div>

        {/* Heading Section */}
        <div className="space-y-2 mb-8">
          <h1 className="text-[36px] font-bold text-primary-container font-lexend tracking-tight">
            Access Denied
          </h1>
          <p className="text-[22px] font-semibold text-secondary font-lexend">
            You don't have permission to view this page
          </p>
        </div>

        {/* Message Content */}
        <div className="max-w-md mx-auto mb-10">
          <p className="text-[16px] text-on-surface-variant mb-6 leading-relaxed">
            Your current account (
            <strong className="text-primary-container">
              {user?.email || "guest@apollo.edu"}
            </strong>
            ) does not have the required permissions to access this module.
          </p>
          <div className="flex items-start gap-3 p-4 bg-surface-container-low rounded-lg text-left border border-outline-variant/20">
            <InfoCircleOutlined className="text-secondary mt-1 text-lg" />
            <p className="text-[14px] text-on-surface-variant leading-relaxed">
              If you believe this is an error, please contact your system
              administrator or check if you need to be assigned to the correct
              role.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            type="primary"
            size="large"
            icon={<DashboardOutlined />}
            onClick={() => {
              const path = user?.role === "student" ? "/courses" : user?.role === "teacher" ? "/classes" : "/dashboard";
              navigate(path);
            }}
            className="!w-full sm:!w-auto !h-[56px] !px-8 !bg-primary-container !text-white !font-bold !rounded-lg !border-none !shadow-md hover:!brightness-110 active:!scale-95 transition-all flex items-center justify-center gap-2"
          >
            {user?.role === "student" ? "Back to Courses" : user?.role === "teacher" ? "Back to Classes" : "Back to Dashboard"}
          </Button>
          <Button
            size="large"
            icon={<UserSwitchOutlined />}
            onClick={() => navigate("/login")}
            className="!w-full sm:!w-auto !h-[56px] !px-8 !bg-white !border-2 !border-primary-container !text-primary-container !font-bold !rounded-lg hover:!bg-surface-container transition-all flex items-center justify-center gap-2"
          >
            Switch Account
          </Button>
        </div>

        {/* Footer Help */}
        <div className="mt-12 pt-6 border-t border-outline-variant/20">
          <p className="text-[12px] text-outline font-semibold uppercase tracking-wider">
            Need help?{" "}
            <a className="text-secondary font-bold hover:underline" href="#">
              Contact Support
            </a>{" "}
            or view{" "}
            <a className="text-secondary font-bold hover:underline" href="#">
              Documentation
            </a>
            .
          </p>
        </div>
      </main>

      {/* Decorative Illustration Background */}
      <div className="fixed bottom-0 right-0 w-1/3 opacity-10 pointer-events-none">
        <img
          alt="Abstract educational shapes"
          className="w-full h-auto grayscale"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuC6NZzRS1PbOW10odhPivEm33aEx3ZSYsJ0FXBk2o6rG5yyBwzHalNI1QI98zj26d2Yx5cUZl_5QcFPKxCegBUoqY3OfUq9TERZTd9nG52AWfYn6xrESEsuK6j9RM1TmVdT3U9pFzMR_PxH0ku3EvbA2IBh8SxWbAblRlM81CNzW8nbbbxMqN08-MYq8i16WngurnBhe69i4JDVFb9b51u_Qg7OZQnrtap0LV_6kUzp6UY7DrNeSHNM9f1TtRV_ldmd9_BXIS8tA6uP"
        />
      </div>
    </div>
  );
};

export default AccessDeniedPage;
