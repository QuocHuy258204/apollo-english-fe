import React, { useState } from "react";
import {
  Card,
  Avatar,
  Tag,
  Button,
  Typography,
  Row,
  Col,
  Space,
  Skeleton,
  Badge,
  Tooltip,
  Modal,
  Form,
  Input,
  DatePicker,
  Select,
  message,
} from "antd";
import {
  EditOutlined,
  ShareAltOutlined,
  MailOutlined,
  IdcardOutlined,
  LockOutlined,
  RiseOutlined,
  FallOutlined,
  FileDoneOutlined,
  CommentOutlined,
  RightOutlined,
  MoreOutlined,
} from "@ant-design/icons";
import { useGetMeQuery, useUpdateProfileMutation } from "../../store/api/authApi";
import { useAppDispatch } from "../../store/hooks";
import { setCredentials } from "../../store/slices/authSlice";
import dayjs from "dayjs";

const { Title, Text } = Typography;

const ProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { data: meData, isLoading, refetch } = useGetMeQuery();
  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
  const user = meData?.data;
  const teacherProfile = user?.teacherProfile;
  const studentProfile = user?.studentProfile;
  const profilePhone = teacherProfile?.phone || studentProfile?.phone || user?.phone || "";

  if (isLoading) {
    return (
      <div className="p-8">
        <Skeleton active avatar paragraph={{ rows: 10 }} />
      </div>
    );
  }

  const isTeacher = user?.role === "teacher";
  const isStudent = user?.role === "student";
  const isAdmin = user?.role === "admin" || user?.role === "superadmin";
  const displayCode = isTeacher
    ? teacherProfile?.teacherCode
    : isStudent
      ? studentProfile?.studentCode
      : "EMP-001";
  const displaySpecialization = isTeacher
    ? teacherProfile?.specialization || "Not updated"
    : isStudent
      ? studentProfile?.level || "Not updated"
      : "Operations";

  const openEditModal = () => {
    form.setFieldsValue({
      name: user?.name,
      email: user?.email,
      phone: profilePhone,
      specialization: teacherProfile?.specialization,
      dateOfBirth: studentProfile?.dateOfBirth
        ? dayjs(studentProfile.dateOfBirth)
        : null,
      level: studentProfile?.level,
      parentPhone: studentProfile?.parentPhone,
      parentEmail: studentProfile?.parentEmail,
    });
    setIsEditOpen(true);
  };

  const handleProfileUpdate = async (values: any) => {
    const payload = {
      name: values.name,
      email: values.email,
      phone: values.phone || "",
      ...(isTeacher && {
        specialization: values.specialization || "",
      }),
      ...(isStudent && {
        dateOfBirth: values.dateOfBirth
          ? values.dateOfBirth.format("YYYY-MM-DD")
          : null,
        level: values.level,
        parentPhone: values.parentPhone || "",
        parentEmail: values.parentEmail || "",
      }),
    };

    try {
      const response = await updateProfile(payload).unwrap();
      dispatch(setCredentials({ user: response.data }));
      await refetch();
      message.success("Profile updated successfully");
      setIsEditOpen(false);
    } catch (error: any) {
      message.error(
        error?.data?.error?.message || "Could not update profile",
      );
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full space-y-6 pb-12">
      {/* Profile Header Card */}
      <Card
        className="!p-0 !overflow-hidden !border-slate-200 !shadow-sm !rounded-xl"
        bodyStyle={{ padding: 0 }}
      >
        <div className="h-48 bg-gradient-to-r from-[#002855] to-[#415f8f] overflow-hidden relative">
          <img
            alt="Banner"
            className="w-full h-full object-cover opacity-40 mix-blend-overlay"
            src="https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2069&auto=format&fit=crop"
          />
          <div className="absolute inset-0 bg-[#001430]/20"></div>
        </div>

        <div className="px-8 py-6 relative">
          <div className="flex flex-col md:flex-row md:items-end gap-6">
            <div className="relative">
              <Avatar
                size={128}
                shape="square"
                className="!rounded-2xl !border-4 !border-white !shadow-lg "
                src={
                  user?.avatar ||
                  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1976&auto=format&fit=crop"
                }
              />
              <Badge
                status="success"
                className="absolute bottom-1 right-1"
                dot
                style={{ width: 16, height: 16, border: "3px solid white" }}
              />
            </div>

            <div className="flex-1 pb-2">
              <div className="flex items-center gap-3">
                <h2 className="text-3xl font-bold text-[#002855] font-lexend">
                  {user?.name}
                </h2>
                <Tag
                  color="#002855"
                  className="!rounded-full !px-3 !py-0.5 !text-[10px] !font-bold !uppercase !tracking-widest !border-none !m-0"
                >
                  {user?.role === "admin"
                    ? "Center Manager"
                    : user?.role === "teacher"
                      ? "Faculty Specialist"
                      : user?.role || "Student"}
                </Tag>
              </div>
              <p className="text-slate-500 font-inter mt-1 flex items-center gap-2">
                <MailOutlined className="text-sm" />
                {user?.email}
              </p>
            </div>

            <div className="flex gap-3 pb-2">
              <Button
                icon={<EditOutlined />}
                onClick={openEditModal}
                className="!flex !items-center !border-slate-200 !text-[#002855] !font-semibold !h-10"
              >
                Edit Profile
              </Button>
              <Button
                type="primary"
                icon={<ShareAltOutlined />}
                className="!flex !items-center !bg-[#ff8928] !border-none !h-10 !font-semibold hover:!bg-[#e67a24]"
              >
                Export Portfolio
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <Row gutter={[24, 24]}>
        {/* Left Column: Info & Metadata */}
        <Col xs={24} lg={8} className="space-y-6">
          {/* Account Overview */}
          <Card
            title={
              <Title level={4} className="!m-0 !text-[#002855] !font-lexend">
                Account Overview
              </Title>
            }
            className="!rounded-xl !shadow-sm !border-slate-200"
            headStyle={{
              borderBottom: "1px solid #f1f5f9",
              padding: "16px 24px",
            }}
            bodyStyle={{ padding: "24px" }}
          >
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Text
                  type="secondary"
                  className="!text-[10px] !font-bold !uppercase !tracking-wider"
                >
                  Status
                </Text>
                <Tag
                  color={user?.status === "active" ? "success" : "default"}
                  className="!rounded-full !px-3 !m-0 !font-bold"
                >
                  {user?.status || "unknown"}
                </Tag>
              </div>
              <div className="flex justify-between items-center">
                <Text
                  type="secondary"
                  className="!text-[10px] !font-bold !uppercase !tracking-wider"
                >
                  Member Since
                </Text>
                <Text className="!font-medium">
                  {user?.createdAt
                    ? dayjs(user.createdAt).format("MMMM YYYY")
                    : "--"}
                </Text>
              </div>
              <div className="flex justify-between items-center">
                <Text
                  type="secondary"
                  className="!text-[10px] !font-bold !uppercase !tracking-wider"
                >
                  Last Login
                </Text>
                <Text className="!font-medium">
                  {user?.lastLogin
                    ? dayjs(user.lastLogin).format("MMM D, YYYY HH:mm")
                    : "--"}
                </Text>
              </div>
              <Button
                block
                icon={<LockOutlined />}
                className="!mt-4 !h-10 !text-[#002855] !font-semibold !border-slate-200"
              >
                Change Password
              </Button>
            </div>
          </Card>

          {/* Academic Credentials */}
          <Card
            title={
              <div className="flex items-center gap-2">
                <IdcardOutlined className="text-[#002855]" />
                <Title level={4} className="!m-0 !text-[#002855] !font-lexend">
                  Academic Credentials
                </Title>
              </div>
            }
            className="!rounded-xl !shadow-sm !border-slate-200"
            headStyle={{
              borderBottom: "1px solid #f1f5f9",
              padding: "16px 24px",
            }}
            bodyStyle={{ padding: "24px" }}
          >
            <div className="space-y-6">
              <div>
                <Text
                  type="secondary"
                  className="!text-[10px] !font-bold !uppercase !tracking-wider block mb-1"
                >
                  {isTeacher
                    ? "Teacher Code"
                    : isStudent
                      ? "Student ID"
                      : "Employee ID"}
                </Text>
                <Text className="!text-lg !font-bold !text-[#002855]">
                  {displayCode || "Not assigned"}
                </Text>
              </div>

              <div>
                <Text
                  type="secondary"
                  className="!text-[10px] !font-bold !uppercase !tracking-wider block mb-1"
                >
                  Specialization
                </Text>
                <div className="flex flex-wrap gap-2 mt-1">
                  <Tag className="!bg-[#e5eeff] !text-[#004785] !border-none !font-bold !text-[10px] !m-0">
                    {displaySpecialization}
                  </Tag>
                  <Tag className="!bg-[#e5eeff] !text-[#004785] !border-none !font-bold !text-[10px] !m-0">
                    {isTeacher ? "Faculty" : isStudent ? "Learner" : "Staff"}
                  </Tag>
                </div>
              </div>

              <div>
                <Text
                  type="secondary"
                  className="!text-[10px] !font-bold !uppercase !tracking-wider block mb-1"
                >
                  Phone Number
                </Text>
                <Text className="!font-medium !text-[#002855]">
                  {profilePhone || "Not updated"}
                </Text>
              </div>

              <div>
                <Text
                  type="secondary"
                  className="!text-[10px] !font-bold !uppercase !tracking-wider block mb-1"
                >
                  Department
                </Text>
                <Text className="!font-medium !text-[#002855]">
                  Department of Humanities
                </Text>
              </div>
            </div>
          </Card>

          {/* CTA Section */}
          <div className="bg-[#002855] p-6 rounded-xl text-white">
            <h4 className="text-xl font-bold mb-2 font-lexend">
              Need Assistance?
            </h4>
            <p className="text-xs text-blue-200 mb-4 opacity-80">
              Our support team is available 24/7 for faculty administrative
              queries.
            </p>
            <Button
              block
              className="!bg-[#ff8928] !border-none !text-white !font-bold !h-10 hover:!bg-[#e67a24]"
            >
              Contact IT Support
            </Button>
          </div>
        </Col>

        {/* Right Column: Dynamic Content */}
        <Col xs={24} lg={16} className="space-y-6">
          {/* Section for Teachers: Assigned Classes */}
          {(isTeacher || isAdmin) && (
            <Card
              title={
                <div className="flex justify-between items-center w-full">
                  <Title
                    level={4}
                    className="!m-0 !text-[#002855] !font-lexend"
                  >
                    Assigned Classes
                  </Title>
                  <Button
                    type="link"
                    className="!p-0 !text-[#ff8928] !font-bold !flex !items-center !gap-1"
                  >
                    View Full Schedule <RightOutlined className="text-xs" />
                  </Button>
                </div>
              }
              className="!rounded-xl !shadow-sm !border-slate-200"
              headStyle={{
                borderBottom: "1px solid #f1f5f9",
                padding: "16px 24px",
              }}
              bodyStyle={{ padding: "24px" }}
            >
              <Row gutter={[16, 16]}>
                {[1, 2].map((i) => (
                  <Col xs={24} md={12} key={i}>
                    <div className="group border border-slate-100 bg-slate-50 rounded-xl p-4 hover:border-[#ff8928] hover:bg-white transition-all cursor-pointer">
                      <div className="flex justify-between mb-3">
                        <Tag
                          color={i === 1 ? "orange" : "default"}
                          className="!rounded !px-2 !py-0 !text-[10px] !font-bold !uppercase !m-0 !border-none"
                        >
                          {i === 1 ? "Active Now" : "Next: 2:00 PM"}
                        </Tag>
                        <MoreOutlined className="text-slate-400" />
                      </div>
                      <h4 className="font-bold text-[#002855] mb-1 font-lexend">
                        {i === 1
                          ? "Advanced English 301"
                          : "Modern Literature II"}
                      </h4>
                      <p className="text-xs text-slate-500 mb-4">
                        {i === 1
                          ? "Room 402 • Mon, Wed, Fri"
                          : "Online (Zoom) • Tue, Thu"}
                      </p>
                      <div className="flex items-center justify-between">
                        <Avatar.Group maxCount={3} size="small">
                          <Avatar src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&h=100&fit=crop" />
                          <Avatar src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop" />
                          <Avatar src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop" />
                          <Avatar style={{ backgroundColor: "#f56a00" }}>
                            +18
                          </Avatar>
                        </Avatar.Group>
                        <Text className="!text-xs !font-bold !text-[#002855]">
                          {i === 1 ? "24 Students" : "34 Students"}
                        </Text>
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>
            </Card>
          )}

          {/* Learning Progress for Students */}
          {isStudent && (
            <Card
              title={
                <div className="flex justify-between items-center w-full">
                  <Title
                    level={4}
                    className="!m-0 !text-[#002855] !font-lexend"
                  >
                    Learning Progress
                  </Title>
                  <Text className="!text-[#002855] !font-bold">
                    Level 4: Advanced
                  </Text>
                </div>
              }
              className="!rounded-xl !shadow-sm !border-slate-200"
              headStyle={{
                borderBottom: "1px solid #f1f5f9",
                padding: "16px 24px",
              }}
              bodyStyle={{ padding: "24px" }}
            >
              <div className="w-full bg-slate-100 rounded-full h-4 mb-8">
                <div
                  className="bg-[#ff8928] h-4 rounded-full"
                  style={{ width: "75%" }}
                ></div>
              </div>
              <Row gutter={[16, 16]}>
                {[
                  { label: "Courses Done", value: "12" },
                  { label: "Attendance", value: "98%" },
                  { label: "GPA", value: "4.8" },
                  { label: "Study Hours", value: "150" },
                ].map((stat, idx) => (
                  <Col xs={12} md={6} key={idx}>
                    <div className="text-center p-4 border border-slate-100 rounded-xl bg-slate-50">
                      <p className="text-2xl font-bold text-[#002855] mb-1 font-lexend">
                        {stat.value}
                      </p>
                      <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                        {stat.label}
                      </p>
                    </div>
                  </Col>
                ))}
              </Row>
            </Card>
          )}

          {/* Performance Insights */}
          <Card
            title={
              <div className="flex justify-between items-center w-full">
                <Title level={4} className="!m-0 !text-[#002855] !font-lexend">
                  Performance Insights
                </Title>
                <Tag className="!bg-slate-100 !text-slate-600 !border-none !font-bold !text-[10px] !m-0 !py-1 !px-2">
                  Last 30 Days
                </Tag>
              </div>
            }
            className="!rounded-xl !shadow-sm !border-slate-200"
            headStyle={{
              borderBottom: "1px solid #f1f5f9",
              padding: "16px 24px",
            }}
            bodyStyle={{ padding: "24px" }}
          >
            <Row gutter={[24, 24]} className="mb-8">
              <Col xs={24} md={8}>
                <div className="p-4 bg-slate-50 rounded-xl">
                  <Text
                    type="secondary"
                    className="!text-[10px] !font-bold !uppercase !tracking-wider block mb-2"
                  >
                    Student Engagement
                  </Text>
                  <Title level={3} className="!m-0 !text-[#002855] !font-bold">
                    94%
                  </Title>
                  <div className="flex items-center text-emerald-600 text-xs mt-1">
                    <RiseOutlined className="text-sm mr-1" /> +2.4% vs last
                    month
                  </div>
                </div>
              </Col>
              <Col xs={24} md={8}>
                <div className="p-4 bg-slate-50 rounded-xl">
                  <Text
                    type="secondary"
                    className="!text-[10px] !font-bold !uppercase !tracking-wider block mb-2"
                  >
                    Avg. Grade Score
                  </Text>
                  <Title level={3} className="!m-0 !text-[#002855] !font-bold">
                    A-
                  </Title>
                  <div className="flex items-center text-emerald-600 text-xs mt-1">
                    <RiseOutlined className="text-sm mr-1" /> +0.2 points
                  </div>
                </div>
              </Col>
              <Col xs={24} md={8}>
                <div className="p-4 bg-slate-50 rounded-xl">
                  <Text
                    type="secondary"
                    className="!text-[10px] !font-bold !uppercase !tracking-wider block mb-2"
                  >
                    Resource Access
                  </Text>
                  <Title level={3} className="!m-0 !text-[#002855] !font-bold">
                    1.2k
                  </Title>
                  <div className="flex items-center text-orange-600 text-xs mt-1">
                    <FallOutlined className="text-sm mr-1" /> -5% inactive
                  </div>
                </div>
              </Col>
            </Row>

            <div className="border-t border-slate-100 pt-6">
              <h4 className="text-sm font-bold text-[#002855] mb-4 font-lexend">
                Recent Academic Activity
              </h4>
              <Space direction="vertical" className="w-full" size={24}>
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-[#ff8928]/10 rounded-full flex items-center justify-center text-[#ff8928] shrink-0">
                    <FileDoneOutlined className="text-lg" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#002855] mb-0.5">
                      Final Exams Published
                    </p>
                    <p className="text-xs text-slate-500">
                      You uploaded the final evaluation papers for Advanced
                      English 301.
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Yesterday, 4:32 PM
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-[#002855]/10 rounded-full flex items-center justify-center text-[#002855] shrink-0">
                    <CommentOutlined className="text-lg" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#002855] mb-0.5">
                      New Grade Feedback
                    </p>
                    <p className="text-xs text-slate-500">
                      You added 12 comments on student "Literature Review"
                      assignments.
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Oct 24, 10:15 AM
                    </p>
                  </div>
                </div>
              </Space>
            </div>
          </Card>
        </Col>
      </Row>

      <Modal
        title="Update Profile"
        open={isEditOpen}
        onCancel={() => setIsEditOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={isUpdating}
        okText="Save Changes"
        cancelText="Cancel"
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleProfileUpdate}
          requiredMark={false}
          className="!mt-6"
        >
          <Form.Item
            label="Full Name"
            name="name"
            rules={[
              { required: true, message: "Please enter your full name" },
              { min: 2, message: "Name must be at least 2 characters" },
            ]}
          >
            <Input placeholder="Full name" />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Please enter your email" },
              { type: "email", message: "Please enter a valid email" },
            ]}
          >
            <Input placeholder="name@apollo.com" />
          </Form.Item>

          <Form.Item label="Phone Number" name="phone">
            <Input placeholder="Phone number" />
          </Form.Item>

          {isTeacher && (
            <Form.Item label="Specialization" name="specialization">
              <Input placeholder="General English, IELTS, TOEIC..." />
            </Form.Item>
          )}

          {isStudent && (
            <>
              <Form.Item label="Date of Birth" name="dateOfBirth">
                <DatePicker className="!w-full" format="YYYY-MM-DD" />
              </Form.Item>

              <Form.Item label="Level" name="level">
                <Select
                  options={["A0", "A1", "A2", "B1", "B2", "C1", "C2"].map(
                    (level) => ({ label: level, value: level }),
                  )}
                />
              </Form.Item>

              <Form.Item label="Parent Phone" name="parentPhone">
                <Input placeholder="Parent phone number" />
              </Form.Item>

              <Form.Item
                label="Parent Email"
                name="parentEmail"
                rules={[
                  { type: "email", message: "Please enter a valid email" },
                ]}
              >
                <Input placeholder="parent@example.com" />
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>

      {/* FAB Fallback for interactions */}
      <Tooltip title="Help & Support">
        <Button
          type="primary"
          shape="circle"
          size="large"
          icon={<CommentOutlined />}
          className="!fixed !bottom-8 !right-8 !h-14 !w-14 !bg-[#ff8928] !border-none !shadow-2xl !flex !items-center !justify-center hover:!scale-110 active:!scale-95 !transition-all !z-50"
        />
      </Tooltip>
    </div>
  );
};

export default ProfilePage;
