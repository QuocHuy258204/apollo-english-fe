import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Form, Input, Button, Checkbox, message } from "antd";
import {
  MailOutlined,
  LockOutlined,
  ArrowRightOutlined,
  EyeInvisibleOutlined,
  EyeTwoTone,
} from "@ant-design/icons";
import { useLoginMutation } from "../../store/api/authApi";
import { useAppDispatch } from "../../store/hooks";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";
import { setCredentials } from "../../store/slices/authSlice";

const LoginPage: React.FC = () => {
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [showSuccess, setShowSuccess] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);

  const onFinish = async (values: any) => {
    try {
      const response = await login(values).unwrap();
      if (response.success) {
        dispatch(
          setCredentials({
            user: response.data,
          }),
        );
        setShowSuccess(true);
        message.success("Login successful!");
        setTimeout(() => {
          let redirectPath = "/dashboard";
          if (response.data.role === "student") redirectPath = "/courses";
          else if (response.data.role === "teacher") redirectPath = "/schedules";
          navigate(redirectPath);
        }, 1500);
      }
    } catch (err: any) {
      message.error(
        err?.data?.error?.message || "An error occurred during login",
      );
    }
  };

  return (
    <div className="w-full max-w-[440px] flex flex-col">
      {/* Logo & Header */}
      <div className="mb-8 text-center md:text-left">
        <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
          <div className="w-10 h-10 bg-primary-container rounded-lg flex items-center justify-center">
            <span
              className="material-symbols-outlined text-white"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              history_edu
            </span>
          </div>
          <span className="text-[22px] font-bold text-primary-container tracking-tight font-lexend">
            Apollo English
          </span>
        </div>
        <h2 className="text-[28px] font-semibold text-on-surface mb-1 font-lexend">
          Sign In
        </h2>
        <p className="text-[14px] text-on-surface-variant font-inter">
          Please enter your credentials to access the platform.
        </p>
      </div>

      <Form
        layout="vertical"
        onFinish={onFinish}
        autoComplete="off"
        className="!flex !flex-col !gap-2"
        requiredMark={false}
      >
        <Form.Item
          label={
            <span className="text-[14px] font-semibold text-on-surface">
              Email Address
            </span>
          }
          name="email"
          rules={[
            { required: true, message: "Please enter your email!" },
            { type: "email", message: "Please enter a valid email!" },
          ]}
        >
          <Input
            prefix={<MailOutlined className="text-outline mr-2 text-[20px]" />}
            placeholder="name@apolloenglish.edu"
            size="large"
            className="!py-3 !bg-white !border-outline-variant !rounded-lg !font-inter !text-[14px]"
          />
        </Form.Item>

        <Form.Item
          label={
            <div className="flex justify-between w-full items-center gap-2">
              <span className="text-[14px] font-semibold text-on-surface">
                Password
              </span>
              <Link
                className="text-[12px] font-semibold text-secondary-container hover:text-[#723600] transition-colors"
                to="/forgot-password"
              >
                Forgot password?
              </Link>
            </div>
          }
          name="password"
          rules={[
            { required: true, message: "Please enter your password!" },
          ]}
        >
          <Input.Password
            prefix={<LockOutlined className="text-outline mr-2 text-[20px]" />}
            placeholder="••••••••"
            size="large"
            className="!py-3 !bg-white !border-outline-variant !rounded-lg !font-inter !text-[14px]"
            iconRender={(visible) =>
              visible ? (
                <EyeTwoTone twoToneColor="#747780" />
              ) : (
                <EyeInvisibleOutlined className="text-outline" />
              )
            }
          />
        </Form.Item>

        <Form.Item name="remember" valuePropName="checked" className="!mb-4">
          <Checkbox className="!text-[14px] !text-on-surface-variant !font-inter">
            Keep me logged in for 30 days
          </Checkbox>
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={isLoading}
            className="!w-full !h-[48px] !bg-primary-container !text-white !font-semibold !rounded-lg !shadow-sm hover:!shadow-md hover:!bg-primary !transition-all active:!scale-[0.98] !duration-150 !flex !items-center !justify-center !gap-2 !border-none"
          >
            <span className="text-[14px]">Login to Dashboard</span>
            {!isLoading && <ArrowRightOutlined className="text-[18px]" />}
          </Button>
        </Form.Item>
      </Form>

      <div className="mt-8 pt-6 border-t border-surface-container flex flex-col gap-4">
        <p className="text-[14px] text-on-surface-variant text-center">
          Don't have an account?{" "}
          <Link
            className="text-primary-container font-semibold hover:underline"
            to="/signup"
          >
            Create Account
          </Link>
        </p>
        <div className="flex justify-center gap-8 mt-2">
          <a
            className="text-[12px] text-outline hover:text-on-surface transition-colors"
            href="#"
          >
            Privacy Policy
          </a>
          <a
            className="text-[12px] text-outline hover:text-on-surface transition-colors"
            href="#"
          >
            Terms of Service
          </a>
          <a
            className="text-[12px] text-outline hover:text-on-surface transition-colors"
            href="#"
          >
            Support
          </a>
        </div>
      </div>

      {/* Success Message Overlay */}
      {showSuccess && (
        <div className="fixed bottom-8 right-8 z-50 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="bg-white border-l-4 border-emerald-500 shadow-2xl p-4 rounded-lg flex items-center gap-4">
            <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
              <span
                className="material-symbols-outlined text-emerald-600 text-[24px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                check_circle
              </span>
            </div>
            <div>
              <p className="text-[14px] font-bold text-on-surface">
                Login Successful
              </p>
              <p className="text-[12px] text-on-surface-variant">
                Redirecting to {user?.role === "student" ? "Courses" : user?.role === "teacher" ? "Schedule" : "Dashboard"}...
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
