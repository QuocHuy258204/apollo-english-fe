import React, { useState } from "react";
import {
  Table,
  Button,
  Tag,
  Space,
  Card,
  Typography,
  Modal,
  Form,
  Select,
  Input,
  message,
  Avatar,
  Pagination,
} from "antd";
import type { TableColumnsType } from "antd";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  UserOutlined,
  BookOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import {
  useGetEnrollmentsQuery,
  useGetStudentEnrollmentsQuery,
  useApproveEnrollmentMutation,
  useRejectEnrollmentMutation,
} from "../../store/api/enrollmentApi";
import { useGetClassesQuery } from "../../store/api/classApi";

import { useSelector } from "react-redux";
import type { RootState } from "../../store";
import { useGetMeQuery } from "../../store/api/authApi";

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const EnrollmentPage: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: meData } = useGetMeQuery();
  const studentId = meData?.data?.studentProfile?._id;

  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isApproveModalVisible, setIsApproveModalVisible] = useState(false);
  const [isRejectModalVisible, setIsRejectModalVisible] = useState(false);
  const [selectedEnrollment, setSelectedEnrollment] = useState<any>(null);

  const [approveForm] = Form.useForm();
  const [rejectForm] = Form.useForm();

  // Conditional data fetching
  const adminParams = {
    page,
    limit: pageSize,
    status: statusFilter === "all" ? undefined : statusFilter,
  };

  const studentParams = {
    studentId: studentId!,
    status: statusFilter === "all" ? undefined : statusFilter,
  };

  const { data: enrollmentsData, isLoading: isEnrollmentsLoading } =
    user?.role === "student"
      ? useGetStudentEnrollmentsQuery(studentParams, { skip: !studentId })
      : useGetEnrollmentsQuery(adminParams);

  const { data: classesData } = useGetClassesQuery({
    courseId: selectedEnrollment?.courseId?._id,
    limit: 1000,
  }, { skip: !selectedEnrollment?.courseId?._id });

  const assignableClasses =
    classesData?.data?.filter((cls: any) => cls.canEnroll) || [];

  const [approveEnrollment, { isLoading: isApproving }] =
    useApproveEnrollmentMutation();
  const [rejectEnrollment, { isLoading: isRejecting }] =
    useRejectEnrollmentMutation();

  const handleApproveClick = (record: any) => {
    setSelectedEnrollment(record);
    approveForm.resetFields();
    approveForm.setFieldsValue({
      classId: record.classId?._id || record.classId,
    });
    setIsApproveModalVisible(true);
  };

  const handleRejectClick = (record: any) => {
    setSelectedEnrollment(record);
    rejectForm.resetFields();
    setIsRejectModalVisible(true);
  };

  const onApproveSubmit = async (values: any) => {
    try {
      await approveEnrollment({
        id: selectedEnrollment._id,
        classId: values.classId,
      }).unwrap();
      message.success("Enrollment approved successfully");
      setIsApproveModalVisible(false);
    } catch (err: any) {
      message.error(
        err?.data?.error?.message ||
          err?.data?.message ||
          "Failed to approve enrollment",
      );
    }
  };

  const onRejectSubmit = async (values: any) => {
    try {
      await rejectEnrollment({
        id: selectedEnrollment._id,
        reason: values.reason,
      }).unwrap();
      message.success("Enrollment rejected");
      setIsRejectModalVisible(false);
    } catch (err: any) {
      message.error(
        err?.data?.error?.message ||
          err?.data?.message ||
          "Failed to reject enrollment",
      );
    }
  };

  const columns: TableColumnsType<any> = [
    {
      title: "STUDENT",
      dataIndex: "studentId",
      key: "student",
      render: (student: any) => (
        <Space>
          <Avatar icon={<UserOutlined />} src={student?.avatar} />
          <Space direction="vertical" size={0}>
            <Text strong>{student?.fullName}</Text>
            <Text type="secondary" className="text-xs">
              {student?.studentCode}
            </Text>
          </Space>
        </Space>
      ),
    },
    {
      title: "COURSE",
      dataIndex: "courseId",
      key: "course",
      render: (course: any) => (
        <Space direction="vertical" size={0}>
          <Text strong>{course?.name}</Text>
          <Tag color="blue">{course?.level}</Tag>
        </Space>
      ),
    },
    {
      title: "CLASS",
      dataIndex: "classId",
      key: "class",
      render: (classData: any) =>
        classData ? (
          <Space direction="vertical" size={0}>
            <Text strong>{classData.className}</Text>
            <Tag color={classData.status === "upcoming" ? "gold" : "green"}>
              {classData.status}
            </Tag>
          </Space>
        ) : (
          <Text type="secondary" className="text-xs">
            Not assigned
          </Text>
        ),
    },
    {
      title: "REQUEST DATE",
      dataIndex: "requestDate",
      key: "requestDate",
      render: (date: string) => dayjs(date).format("DD MMM YYYY, HH:mm"),
    },
    {
      title: "STATUS",
      dataIndex: "enrollmentStatus",
      key: "status",
      render: (status: string) => {
        const colors: any = {
          pending: "warning",
          approved: "processing",
          enrolled: "success",
          rejected: "error",
          completed: "default",
        };
        return (
          <Tag
            color={colors[status]}
            className="uppercase font-bold text-[10px] px-3 !rounded-full"
          >
            {status}
          </Tag>
        );
      },
    },
  ];

  if (user?.role !== "student") {
    columns.push({
      title: "ACTIONS",
      key: "actions",
      render: (_: any, record: any) => {
        const canConfirm = ["pending", "approved"].includes(
          record.enrollmentStatus,
        );

        if (!canConfirm) {
          return (
            <Text type="secondary" className="text-xs">
              No action
            </Text>
          );
        }

        return (
          <Space size="small">
            <Button
              type="primary"
              size="small"
              icon={<CheckCircleOutlined />}
              onClick={() => handleApproveClick(record)}
              className="!bg-primary"
            >
              {record.enrollmentStatus === "approved" ? "Assign Class" : "Approve"}
            </Button>
            <Button
              danger
              size="small"
              icon={<CloseCircleOutlined />}
              onClick={() => handleRejectClick(record)}
            >
              Reject
            </Button>
          </Space>
        );
      },
    });
  }

  return (
    <div className="p-2 md:p-8 space-y-6 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <div>
          <Title level={2} className="!mb-0 font-lexend text-primary">
            {user?.role === "student"
              ? "My Enrollment Requests"
              : "Enrollment Management"}
          </Title>
          <Text type="secondary">
            {user?.role === "student"
              ? "Track the status of your admission requests"
              : "Review and manage student admission requests"}
          </Text>
        </div>
      </div>

      <Card className="shadow-sm border-outline-variant/30 overflow-hidden">
        {/* Filter Section */}
        <div className="mb-6">
          {/* Desktop Filter Buttons */}
          <div className="hidden sm:flex flex-wrap gap-3">
            <Button
              type={statusFilter === "all" ? "primary" : "default"}
              onClick={() => {
                setStatusFilter("all");
                setPage(1);
              }}
              className={statusFilter === "all" ? "!bg-primary" : ""}
            >
              All Status
            </Button>
            <Button
              type={statusFilter === "pending" ? "primary" : "default"}
              onClick={() => {
                setStatusFilter("pending");
                setPage(1);
              }}
              className={statusFilter === "pending" ? "!bg-primary" : ""}
            >
              Pending
            </Button>
            <Button
              type={statusFilter === "approved" ? "primary" : "default"}
              onClick={() => {
                setStatusFilter("approved");
                setPage(1);
              }}
              className={statusFilter === "approved" ? "!bg-primary" : ""}
            >
              Approved
            </Button>
            <Button
              type={statusFilter === "enrolled" ? "primary" : "default"}
              onClick={() => {
                setStatusFilter("enrolled");
                setPage(1);
              }}
              className={statusFilter === "enrolled" ? "!bg-primary" : ""}
            >
              Enrolled
            </Button>
            <Button
              type={statusFilter === "rejected" ? "primary" : "default"}
              onClick={() => {
                setStatusFilter("rejected");
                setPage(1);
              }}
              className={statusFilter === "rejected" ? "!bg-primary" : ""}
            >
              Rejected
            </Button>
          </div>

          {/* Mobile Filter Select */}
          <div className="sm:hidden">
            <Select
              value={statusFilter}
              onChange={(value) => {
                setStatusFilter(value);
                setPage(1);
              }}
              className="w-full !h-10"
              placeholder="Select status"
            >
              <Option value="all">All Status</Option>
              <Option value="pending">Pending</Option>
              <Option value="approved">Approved</Option>
              <Option value="enrolled">Enrolled</Option>
              <Option value="rejected">Rejected</Option>
            </Select>
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block">
          <Table
            columns={columns}
            dataSource={enrollmentsData?.data}
            loading={isEnrollmentsLoading}
            rowKey="_id"
            pagination={{
              current: page,
              pageSize: pageSize,
              total: enrollmentsData?.meta?.total,
              onChange: (p, s) => {
                setPage(p);
                setPageSize(s);
              },
            }}
            scroll={{ x: 1000 }}
          />
        </div>

        {/* Mobile Card View (<= 767px) */}
        <div className="md:hidden space-y-4">
          {isEnrollmentsLoading ? (
            <div className="py-20 text-center">
              <Text type="secondary">Loading enrollments...</Text>
            </div>
          ) : enrollmentsData?.data?.length > 0 ? (
            <>
              {enrollmentsData.data.map((record: any) => (
                <Card
                  key={record._id}
                  className="shadow-sm border-slate-100 !rounded-2xl overflow-hidden active:scale-[0.98] transition-transform"
                  styles={{ body: { padding: 16 } }}
                >
                  <div className="flex justify-between items-start mb-3">
                    <Space>
                      <Avatar icon={<UserOutlined />} src={record.studentId?.avatar} />
                      <div className="flex flex-col">
                        <Text className="font-bold text-primary">
                          {record.studentId?.fullName}
                        </Text>
                        <Text type="secondary" className="text-xs">
                          {record.studentId?.studentCode}
                        </Text>
                      </div>
                    </Space>
                    <Tag
                      color={
                        record.enrollmentStatus === "enrolled" ? "success" : 
                        record.enrollmentStatus === "pending" ? "warning" : 
                        record.enrollmentStatus === "approved" ? "processing" : "error"
                      }
                      className="!rounded-full px-2 uppercase text-[9px] font-bold"
                    >
                      {record.enrollmentStatus}
                    </Tag>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <BookOutlined className="text-primary" />
                      <span className="font-medium">{record.courseId?.name}</span>
                      <Tag color="blue" className="text-[10px] !m-0">{record.courseId?.level}</Tag>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <CheckCircleOutlined className="text-primary" />
                      <span>{record.classId?.className || "Not assigned"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <ClockCircleOutlined />
                      <span>{dayjs(record.requestDate).format("DD MMM YYYY, HH:mm")}</span>
                    </div>
                  </div>

                  {user?.role !== "student" &&
                    ["pending", "approved"].includes(record.enrollmentStatus) && (
                    <div className="pt-3 border-t border-slate-50 flex gap-2">
                      <Button
                        type="primary"
                        block
                        size="small"
                        icon={<CheckCircleOutlined />}
                        onClick={() => handleApproveClick(record)}
                        className="!bg-primary"
                      >
                        {record.enrollmentStatus === "approved" ? "Assign Class" : "Approve"}
                      </Button>
                      <Button
                        danger
                        block
                        size="small"
                        icon={<CloseCircleOutlined />}
                        onClick={() => handleRejectClick(record)}
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                </Card>
              ))}
              
              <div className="pt-4 flex justify-center">
                <Pagination
                  simple
                  current={page}
                  pageSize={pageSize}
                  total={enrollmentsData?.meta?.total}
                  onChange={(p) => setPage(p)}
                />
              </div>
            </>
          ) : (
            <div className="py-20 text-center">
              <Text type="secondary">No enrollments found</Text>
            </div>
          )}
        </div>
      </Card>

      {/* Approve Modal */}
      <Modal
        title={
          selectedEnrollment?.enrollmentStatus === "approved"
            ? "Assign Class"
            : "Approve Enrollment"
        }
        open={isApproveModalVisible}
        onCancel={() => setIsApproveModalVisible(false)}
        footer={null}
        centered
      >
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
          <div className="flex items-center gap-3">
            <Avatar size="large" icon={<UserOutlined />} />
            <div>
              <div className="font-bold">
                {selectedEnrollment?.studentId?.fullName}
              </div>
              <div className="text-xs text-slate-500">
                Requesting: {selectedEnrollment?.courseId?.name}
              </div>
            </div>
          </div>
        </div>

        <Form form={approveForm} layout="vertical" onFinish={onApproveSubmit}>
          <Form.Item
            label="Class"
            name="classId"
            help="Only upcoming classes or ongoing classes with 1-2 completed sessions are available."
            rules={[{ required: true, message: "Please select a class" }]}
          >
            <Select
              placeholder="Select a class"
              showSearch
              optionFilterProp="children"
              notFoundContent="No eligible classes for this course"
            >
              {assignableClasses.map((cls: any) => (
                <Option key={cls._id} value={cls._id}>
                  {cls.className} ({cls.currentStudents}/{cls.maxStudents}) - {cls.status}
                  {cls.status === "ongoing"
                    ? `, ${cls.completedSessions} sessions completed`
                    : ""}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <div className="flex justify-end gap-3 mt-6">
            <Button onClick={() => setIsApproveModalVisible(false)}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={isApproving}
              className="!bg-primary"
            >
              {selectedEnrollment?.enrollmentStatus === "approved"
                ? "Assign Class"
                : "Approve & Enroll"}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Reject Modal */}
      <Modal
        title="Reject Enrollment"
        open={isRejectModalVisible}
        onCancel={() => setIsRejectModalVisible(false)}
        footer={null}
        centered
      >
        <Form form={rejectForm} layout="vertical" onFinish={onRejectSubmit}>
          <Form.Item
            label="Reason for Rejection"
            name="reason"
            rules={[{ required: true, message: "Please provide a reason" }]}
          >
            <TextArea
              rows={4}
              placeholder="e.g. Prerequisites not met, course full, etc."
            />
          </Form.Item>

          <div className="flex justify-end gap-3 mt-6">
            <Button onClick={() => setIsRejectModalVisible(false)}>
              Cancel
            </Button>
            <Button
              type="primary"
              danger
              htmlType="submit"
              loading={isRejecting}
            >
              Confirm Reject
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default EnrollmentPage;
