import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Form, Input, Button, Select, message, ConfigProvider, DatePicker } from "antd";
import {
  UserOutlined,
  MailOutlined,
  LockOutlined,
  ArrowRightOutlined,
  PhoneOutlined,
  CalendarOutlined,
  ReadOutlined,
} from "@ant-design/icons";
import { useRegisterMutation } from "../../store/api/authApi";

const { Option } = Select;

const SignUpPage: React.FC = () => {
  const [register, { isLoading }] = useRegisterMutation();
  const navigate = useNavigate();
  const [showSuccess, setShowSuccess] = useState(false);
  const [form] = Form.useForm();
  const role = Form.useWatch("role", form);

  const onFinish = async (values: any) => {
    try {
      const response = await register({
        name: values.full_name,
        email: values.email,
        password: values.password,
        role: values.role,
        specialization: values.specialization,
        phone: values.phone,
        dateOfBirth: values.date_of_birth ? values.date_of_birth.toISOString() : null,
        level: values.level,
      }).unwrap();

      if (response.success) {
        setShowSuccess(true);
        message.success("Account created successfully!");
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      }
    } catch (err: any) {
      message.error(
        err?.data?.error?.message || "An error occurred during registration",
      );
    }
  };

  return (
    <div className="relative w-full max-w-[560px] bg-white rounded-xl shadow-[0_4px_24px_-10px_rgba(0,40,85,0.08)] border border-outline-variant/30 overflow-hidden z-20">
      {/* Card Header Section */}
      <div className="!px-16 pt-12 pb-6 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 bg-primary-container rounded-lg mb-4">
          <span className="material-symbols-outlined text-white text-3xl">
            school
          </span>
        </div>
        <h1 className="text-3xl font-bold text-primary-container mb-1 font-lexend">
          Apollo English
        </h1>
        <p className="text-sm text-on-surface-variant">
          Create your training management account
        </p>
      </div>

      {/* Registration Form */}
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        autoComplete="off"
        className="!px-16 !pb-12 space-y-0"
        requiredMark={false}
        initialValues={{ role: "student" }}
      >
        {/* Full Name */}
        <Form.Item
          label={
            <span className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider">
              Full Name
            </span>
          }
          name="full_name"
          rules={[
            { required: true, message: "Please enter your full name!" },
          ]}
        >
          <Input
            prefix={<UserOutlined className="text-outline mr-2" />}
            placeholder="John Doe"
            size="large"
            className="!py-3 !bg-surface-container-low !border-outline-variant/50 !rounded-lg !text-sm"
          />
        </Form.Item>

        {/* Email Address */}
        <Form.Item
          label={
            <span className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider">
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
            prefix={<MailOutlined className="text-outline mr-2" />}
            placeholder="email@apollo.edu"
            size="large"
            className="!py-3 !bg-surface-container-low !border-outline-variant/50 !rounded-lg !text-sm"
          />
        </Form.Item>

        {/* Phone Number (Common) */}
        <Form.Item
          label={
            <span className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider">
              Phone Number
            </span>
          }
          name="phone"
          rules={[
            { required: true, message: "Please enter your phone number!" },
          ]}
        >
          <Input
            prefix={<PhoneOutlined className="text-outline mr-2" />}
            placeholder="090 XXX XXXX"
            size="large"
            className="!py-3 !bg-surface-container-low !border-outline-variant/50 !rounded-lg !text-sm"
          />
        </Form.Item>

        {/* Role Selection */}
        <Form.Item
          label={
            <span className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider">
              Role
            </span>
          }
          name="role"
          rules={[
            { required: true, message: "Please select your role!" },
          ]}
        >
          <Select
            placeholder="Select your role"
            size="large"
            className="!h-[48px] !rounded-lg"
            suffixIcon={
              <span className="material-symbols-outlined text-outline">
                expand_more
              </span>
            }
          >
            <Option value="student">Student</Option>
            <Option value="teacher">Teacher</Option>
            {/* <Option value="staff">Staff</Option> */}
          </Select>
        </Form.Item>

        {/* Specialization (Only for Teachers) */}
        {role === "teacher" && (
          <Form.Item
            label={
              <span className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider">
                Specialization
              </span>
            }
            name="specialization"
            rules={[
              { required: true, message: "Please enter your specialization!" },
            ]}
            extra={
              <span className="text-[11px] text-on-surface-variant/70 italic mt-1 block">
                Enter multiple specializations separated by commas (e.g. IELTS, TOEIC, Young Learners)
              </span>
            }
          >
            <Input
              placeholder="e.g. IELTS, Business English"
              size="large"
              className="!py-3 !bg-surface-container-low !border-outline-variant/50 !rounded-lg !text-sm"
            />
          </Form.Item>
        )}

        {/* Student Specific Fields */}
        {role === "student" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item
              label={
                <span className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider">
                  Date of Birth
                </span>
              }
              name="date_of_birth"
              rules={[
                { required: true, message: "Please select your date of birth!" },
              ]}
            >
              <DatePicker
                className="!w-full !py-3 !bg-surface-container-low !border-outline-variant/50 !rounded-lg !text-sm"
                size="large"
                format="DD/MM/YYYY"
                placeholder="DD/MM/YYYY"
                suffixIcon={<CalendarOutlined className="text-outline" />}
              />
            </Form.Item>

            <Form.Item
              label={
                <span className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider">
                  Academic Level
                </span>
              }
              name="level"
              rules={[
                { required: true, message: "Please select your level!" },
              ]}
              initialValue="A0"
            >
              <Select
                placeholder="Select level"
                size="large"
                className="!h-[48px] !rounded-lg"
                suffixIcon={<ReadOutlined className="text-outline" />}
              >
                {['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(lvl => (
                  <Option key={lvl} value={lvl}>{lvl}</Option>
                ))}
              </Select>
            </Form.Item>
          </div>
        )}

        {/* Password Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Form.Item
            label={
              <span className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider">
                Password
              </span>
            }
            name="password"
            rules={[
              { required: true, message: "Please enter your password!" },
              {
                min: 6,
                message: "Password must be at least 6 characters!",
              },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined className="text-outline mr-2" />}
              placeholder="••••••••"
              size="large"
              className="!py-3 !bg-surface-container-low !border-outline-variant/50 !rounded-lg !text-sm"
            />
          </Form.Item>

          <Form.Item
            label={
              <span className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider">
                Confirm Password
              </span>
            }
            name="confirm_password"
            dependencies={["password"]}
            rules={[
              {
                required: true,
                message: "Please confirm your password!",
              },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error("Passwords do not match!"),
                  );
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined className="text-outline mr-2" />}
              placeholder="••••••••"
              size="large"
              className="!py-3 !bg-surface-container-low !border-outline-variant/50 !rounded-lg !text-sm"
            />
          </Form.Item>
        </div>

        {/* Submit Action */}
        <Form.Item className="!pt-4">
          <ConfigProvider
            theme={{
              token: {
                colorPrimary: "#ff8928",
              },
            }}
          >
            <Button
              type="primary"
              htmlType="submit"
              loading={isLoading}
              className="!w-full !h-[56px] !text-on-secondary-fixed !font-bold !rounded-lg hover:!brightness-110 active:!scale-[0.98] !transition-all !shadow-none !flex !items-center !justify-center !gap-2 !border-none"
            >
              <span className="!text-sm !uppercase !tracking-wider">
                Create Account
              </span>
              {!isLoading && <ArrowRightOutlined />}
            </Button>
          </ConfigProvider>
        </Form.Item>

        {/* Secondary Action */}
        <div className="!pt-4 text-center">
          <p className="text-sm text-on-surface-variant">
            Already have an account?
            <Link
              className="text-primary-container font-semibold hover:underline decoration-secondary-container decoration-2 underline-offset-4 ml-1"
              to="/login"
            >
              Login
            </Link>
          </p>
        </div>
      </Form>

      {/* Branding Stripe at bottom */}
      <div className="h-1.5 w-full flex">
        <div className="flex-grow bg-primary-container"></div>
        <div className="flex-grow bg-secondary-container"></div>
        <div className="flex-grow bg-primary-container"></div>
      </div>

      {/* Success Modal Overlay */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white p-8 rounded-2xl shadow-2xl text-center max-w-sm mx-4 animate-in zoom-in duration-300">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span
                className="material-symbols-outlined text-emerald-600 text-4xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                check_circle
              </span>
            </div>
            <h3 className="text-xl font-bold text-on-surface mb-2">
              Account Created!
            </h3>
            <p className="text-sm text-on-surface-variant mb-6">
              Your account has been successfully created. You can now log in.
            </p>
            <div className="w-full bg-emerald-500 h-1 rounded-full overflow-hidden">
              <div className="bg-emerald-200 h-full animate-progress origin-left"></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SignUpPage;
