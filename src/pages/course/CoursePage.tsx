import React, { useState } from "react";
import {
  Table,
  Input,
  Select,
  Button,
  Tag,
  Space,
  Card,
  Typography,
  Modal,
  Form,
  InputNumber,
  message,
  Popconfirm,
  Tooltip,
  Pagination,
} from "antd";
import type { TableColumnsType } from "antd";
import {
  SearchOutlined,
  FilterOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  BookOutlined,
  FieldTimeOutlined,
  UnorderedListOutlined,
  DollarOutlined,
  CheckCircleOutlined,
  CopyOutlined,
} from "@ant-design/icons";
import {
  useGetCoursesQuery,
  useCreateCourseMutation,
  useUpdateCourseMutation,
  useDeleteCourseMutation,
  useBulkCreateCoursesMutation,
} from "../../store/api/courseApi";
import {
  useCreateEnrollmentMutation,
  useGetStudentEnrollmentsQuery,
} from "../../store/api/enrollmentApi";
import { useGetClassesQuery } from "../../store/api/classApi";
import { useGetMeQuery } from "../../store/api/authApi";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";
import { useDebounce } from "../../hooks/useDebounce";
import { getDifference } from "../../utils/diff";

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const CoursePage: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: meData } = useGetMeQuery();
  const studentId = meData?.data?.studentProfile?._id;

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [levelFilter, setLevelFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isBulkModalVisible, setIsBulkModalVisible] = useState(false);
  const [isEnrollModalVisible, setIsEnrollModalVisible] = useState(false);
  const [editingCourse, setEditingCourse] = useState<any>(null);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);

  const [form] = Form.useForm();
  const [bulkForm] = Form.useForm();
  const [enrollForm] = Form.useForm();
  const debouncedSearch = useDebounce(searchText, 500);

  const { data, isLoading } = useGetCoursesQuery({
    page,
    limit: pageSize,
    search: debouncedSearch,
    status: statusFilter,
    level: levelFilter,
  });

  const [createCourse, { isLoading: isCreating }] = useCreateCourseMutation();
  const [updateCourse, { isLoading: isUpdating }] = useUpdateCourseMutation();
  const [deleteCourse] = useDeleteCourseMutation();
  const [bulkCreateCourses, { isLoading: isBulkCreating }] =
    useBulkCreateCoursesMutation();
  const [createEnrollment, { isLoading: isEnrolling }] =
    useCreateEnrollmentMutation();
  const { data: availableClassesData, isLoading: isLoadingAvailableClasses } =
    useGetClassesQuery(
      {
        courseId: selectedCourse?._id,
        availableForEnrollment: true,
        limit: 1000,
      },
      {
        skip:
          user?.role !== "student" ||
          !isEnrollModalVisible ||
          !selectedCourse?._id,
      },
    );

  const availableClasses =
    availableClassesData?.data?.filter((cls: any) => cls.canEnroll) || [];

  const handleAdd = () => {
    setEditingCourse(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (record: any) => {
    setEditingCourse(record);
    form.setFieldsValue(record);
    setIsModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCourse(id).unwrap();
      message.success("Course deleted successfully");
    } catch (err: any) {
      message.error(err?.data?.message || "Failed to delete course");
    }
  };

  const handleEnrollClick = (course: any) => {
    console.log(user);
    if (!studentId && user?.role === "student") {
      message.warning("Your student profile is not set up correctly");
      return;
    }
    setSelectedCourse(course);
    enrollForm.resetFields();
    setIsEnrollModalVisible(true);
  };

  const handleEnrollSubmit = async (values: any) => {
    try {
      await createEnrollment({
        studentId,
        courseId: selectedCourse._id,
        classId: values.classId,
      }).unwrap();
      message.success("Enrollment request submitted successfully");
      setIsEnrollModalVisible(false);
    } catch (err: any) {
      message.error(
        err?.data?.error?.message ||
          err?.data?.message ||
          "Failed to submit enrollment request",
      );
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editingCourse) {
        const changedFields = getDifference(values, editingCourse);

        if (Object.keys(changedFields).length === 0) {
          message.info("No changes detected");
          setIsModalVisible(false);
          return;
        }

        await updateCourse({
          id: editingCourse._id,
          ...changedFields,
        }).unwrap();
        message.success("Course updated successfully");
      } else {
        await createCourse(values).unwrap();
        message.success("Course created successfully");
      }
      setIsModalVisible(false);
    } catch (err: any) {
      message.error(err?.data?.message || "Failed to save course");
    }
  };

  const handleBulkSubmit = async (values: any) => {
    try {
      const { names, ...defaults } = values;
      const courseNames = names
        .split("\n")
        .map((n: string) => n.trim())
        .filter((n: string) => n.length > 0);

      if (courseNames.length === 0) {
        message.warning("Please enter at least one course name");
        return;
      }

      const coursesToCreate = courseNames.map((name: string) => ({
        name,
        ...defaults,
        status: "active",
      }));

      await bulkCreateCourses(coursesToCreate).unwrap();
      message.success(`${coursesToCreate.length} courses created successfully`);
      setIsBulkModalVisible(false);
      bulkForm.resetFields();
    } catch (err: any) {
      message.error(err?.data?.message || "Failed to create bulk courses");
    }
  };

  const { data: studentEnrollments } = useGetStudentEnrollmentsQuery(
    { studentId: studentId!, limit: 1000 },
    { skip: !studentId || user?.role !== "student" },
  );

  const getCourseEnrollmentStatus = (courseId: string) => {
    const enrollment = studentEnrollments?.data?.find(
      (enrollment: any) =>
        (enrollment.courseId?._id || enrollment.courseId) === courseId,
    );
    return enrollment?.enrollmentStatus;
  };

  const getEnrollmentButtonState = (courseId: string) => {
    const status = getCourseEnrollmentStatus(courseId);

    if (status === "pending") {
      return {
        label: "Pending",
        disabled: true,
        className: "!bg-amber-100 !text-amber-700 !border-amber-200",
      };
    }
    if (status === "approved") {
      return {
        label: "Approved",
        disabled: true,
        className: "!bg-blue-100 !text-blue-700 !border-blue-200",
      };
    }
    if (status === "enrolled") {
      return {
        label: "Enrolled",
        disabled: true,
        className: "!bg-emerald-100 !text-emerald-700 !border-emerald-200",
      };
    }
    if (status === "completed") {
      return {
        label: "Completed",
        disabled: true,
        className: "!bg-slate-200 !text-slate-500 !border-slate-300",
      };
    }
    if (status === "rejected") {
      return {
        label: "Enroll Again",
        disabled: false,
        className: "!bg-primary",
      };
    }

    return {
      label: "Enroll Now",
      disabled: false,
      className: "!bg-primary",
    };
  };

  const columns: TableColumnsType<any> = [
    {
      title: "COURSE NAME",
      dataIndex: "name",
      key: "name",
      render: (text: string, record: any) => (
        <div className="flex flex-col">
          <Text className="font-bold text-on-surface">{text}</Text>
          <Tooltip title={record.description}>
            <Text type="secondary" className="text-xs truncate max-w-[200px]">
              {record.description || "No description"}
            </Text>
          </Tooltip>
        </div>
      ),
    },
    {
      title: "LEVEL",
      dataIndex: "level",
      key: "level",
      render: (level: string) => (
        <Tag color="blue" className="!rounded-full px-3">
          {level}
        </Tag>
      ),
    },
    {
      title: "DURATION",
      key: "duration",
      render: (_: any, record: any) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-on-surface-variant">
            <FieldTimeOutlined className="text-primary" />
            {record.duration_weeks} Weeks
          </div>
          <div className="flex items-center gap-2 text-xs text-on-surface-variant">
            <UnorderedListOutlined className="text-primary" />
            {record.total_sessions} Sessions
          </div>
        </div>
      ),
    },
    {
      title: "PRICE",
      dataIndex: "price",
      key: "price",
      render: (price: number) => (
        <div className="flex items-center gap-1 font-bold text-emerald-600">
          <DollarOutlined />
          {price.toLocaleString()} VND
        </div>
      ),
    },
    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        let color = "default";
        if (status === "active") color = "success";
        if (status === "inactive") color = "error";
        if (status === "draft") color = "warning";
        return (
          <Tag
            color={color}
            className="!rounded-full px-3 uppercase text-[10px] font-bold"
          >
            {status}
          </Tag>
        );
      },
    },
  ];

  if (user?.role !== "teacher") {
    columns.push({
      title: "ACTIONS",
      key: "actions",
      fixed: "right" as const,
      width: 150,
      render: (_: any, record: any) => (
        <Space size="small">
          {user?.role === "student" ? (
            (() => {
              const buttonState = getEnrollmentButtonState(record._id);
              return (
                <Button
                  type="primary"
                  size="small"
                  icon={buttonState.disabled ? <BookOutlined /> : <CheckCircleOutlined />}
                  onClick={() => handleEnrollClick(record)}
                  className={`!rounded-lg ${buttonState.className}`}
                  disabled={buttonState.disabled}
                >
                  {buttonState.label}
                </Button>
              );
            })()
          ) : (user?.role === "admin" || user?.role === "superadmin") ? (
            <>
              <Button
                type="text"
                icon={<EditOutlined className="text-primary" />}
                onClick={() => handleEdit(record)}
              />
              <Popconfirm
                title="Delete course?"
                description="Are you sure you want to delete this course?"
                onConfirm={() => handleDelete(record._id)}
                okText="Yes"
                cancelText="No"
                okButtonProps={{ danger: true }}
              >
                <Button type="text" danger icon={<DeleteOutlined />} />
              </Popconfirm>
            </>
          ) : null}
        </Space>
      ),
    });
  }

  return (
    <div className="p-2 md:p-8 space-y-6 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <div>
          <Title level={2} className="!mb-0 font-lexend text-primary">
            {user?.role === "student"
              ? "Available Courses"
              : "Course Management"}
          </Title>
          <Text type="secondary">
            {user?.role === "student"
              ? "Explore our academic programs and enroll today"
              : "Create and manage academic courses and programs"}
          </Text>
        </div>
        {(user?.role === "admin" || user?.role === "superadmin") && (
          <Space>
            <Button
              icon={<CopyOutlined />}
              onClick={() => {
                bulkForm.resetFields();
                setIsBulkModalVisible(true);
              }}
              className="!h-11 !rounded-xl border-primary text-primary hover:!text-primary/80"
            >
              Bulk Create
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
              className="!h-11 !rounded-xl !bg-primary hover:!bg-primary/90 shadow-md shadow-primary/20"
            >
              Add New Course
            </Button>
          </Space>
        )}
      </div>

      <Card className="shadow-sm border-outline-variant/30 overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Input
            placeholder="Search courses..."
            prefix={<SearchOutlined className="text-outline" />}
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setPage(1);
            }}
            className="!w-full !h-10 !rounded-xl"
            allowClear
          />
          <Select
            value={statusFilter}
            onChange={(value) => {
              setStatusFilter(value);
              setPage(1);
            }}
            className="!w-full !h-10"
            suffixIcon={<FilterOutlined />}
          >
            <Option value="All">All Statuses</Option>
            <Option value="active">Active</Option>
            <Option value="inactive">Inactive</Option>
            <Option value="draft">Draft</Option>
          </Select>
          <Select
            value={levelFilter}
            onChange={(value) => {
              setLevelFilter(value);
              setPage(1);
            }}
            className="!w-full !h-10"
            suffixIcon={<BookOutlined />}
          >
            <Option value="All">All Levels</Option>
            {["A0", "A1", "A2", "B1", "B2", "C1", "C2"].map((lvl) => (
              <Option key={lvl} value={lvl}>
                {lvl}
              </Option>
            ))}
          </Select>
          <Button
            onClick={() => {
              setSearchText("");
              setStatusFilter("All");
              setLevelFilter("All");
              setPage(1);
            }}
            icon={<FilterOutlined />}
            className="!w-full !h-10 !rounded-xl border-slate-200"
          >
            Reset Filters
          </Button>
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block">
          <Table
            columns={columns}
            dataSource={data?.data}
            loading={isLoading}
            rowKey="_id"
            pagination={{
              current: page,
              pageSize: pageSize,
              total: data?.meta?.total,
              onChange: (p, s) => {
                setPage(p);
                setPageSize(s);
              },
              showSizeChanger: true,
              className: "!mt-6",
            }}
            scroll={{ x: 1000 }}
            className="course-table"
          />
        </div>

        {/* Mobile Card View (<= 767px) */}
        <div className="md:hidden space-y-4">
          {isLoading ? (
            <div className="py-20 text-center">
              <Text type="secondary">Loading courses...</Text>
            </div>
          ) : data?.data?.length > 0 ? (
            <>
              {data.data.map((record: any) => (
                <Card
                  key={record._id}
                  className="shadow-sm border-slate-100 !rounded-2xl overflow-hidden active:scale-[0.98] transition-transform"
                  onClick={() => handleEdit(record)}
                  styles={{ body: { padding: 16 } }}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex flex-col">
                      <Text className="font-bold text-base text-primary">
                        {record.name}
                      </Text>
                      <Text type="secondary" className="text-xs">
                        Level: {record.level}
                      </Text>
                    </div>
                    <Tag
                      color={record.status === "active" ? "success" : record.status === "draft" ? "warning" : "error"}
                      className="!rounded-full px-2 uppercase text-[9px] font-bold"
                    >
                      {record.status}
                    </Tag>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <FieldTimeOutlined className="text-primary" />
                      <span>{record.duration_weeks} Weeks / {record.total_sessions} Sessions</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm font-bold text-emerald-600">
                      <DollarOutlined />
                      <span>{record.price?.toLocaleString()} VND</span>
                    </div>
                  </div>

                  {user?.role === "student" && (
                    <div className="pt-3 border-t border-slate-50">
                      {(() => {
                        const buttonState = getEnrollmentButtonState(record._id);
                        return (
                          <Button
                            type="primary"
                            block
                            icon={buttonState.disabled ? <BookOutlined /> : <CheckCircleOutlined />}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEnrollClick(record);
                            }}
                            className={`!rounded-xl ${buttonState.className}`}
                            disabled={buttonState.disabled}
                          >
                            {buttonState.label}
                          </Button>
                        );
                      })()}
                    </div>
                  )}
                </Card>
              ))}
              
              <div className="pt-4 flex justify-center">
                <Pagination
                  simple
                  current={page}
                  pageSize={pageSize}
                  total={data?.meta?.total}
                  onChange={(p) => setPage(p)}
                />
              </div>
            </>
          ) : (
            <div className="py-20 text-center">
              <Text type="secondary">No courses found</Text>
            </div>
          )}
        </div>
      </Card>

      {/* Course Edit/Create Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2 pb-2 border-b border-outline-variant/30">
            {editingCourse ? (
              <EditOutlined className="text-primary" />
            ) : (
              <PlusOutlined className="text-primary" />
            )}
            <span className="font-lexend font-bold">
              {editingCourse ? "Edit Course" : "Create New Course"}
            </span>
          </div>
        }
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={700}
        centered
        className="custom-modal"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="mt-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Course Name
                </span>
              }
              name="name"
              rules={[{ required: true, message: "Course name is required" }]}
              className="md:col-span-2"
            >
              <Input placeholder="e.g. IELTS Foundation" className="!py-2" />
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Description
                </span>
              }
              name="description"
              className="md:col-span-2"
            >
              <TextArea
                rows={3}
                placeholder="Describe the course objectives and content..."
              />
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Academic Level
                </span>
              }
              name="level"
              rules={[{ required: true, message: "Level is required" }]}
            >
              <Select placeholder="Select level">
                {["A0", "A1", "A2", "B1", "B2", "C1", "C2"].map((lvl) => (
                  <Option key={lvl} value={lvl}>
                    {lvl}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Status
                </span>
              }
              name="status"
              initialValue="active"
            >
              <Select>
                <Option value="active">Active</Option>
                <Option value="inactive">Inactive</Option>
                <Option value="draft">Draft</Option>
              </Select>
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Duration (Weeks)
                </span>
              }
              name="duration_weeks"
              rules={[{ required: true, message: "Duration is required" }]}
            >
              <InputNumber min={1} className="w-full !py-1" />
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Total Sessions
                </span>
              }
              name="total_sessions"
              rules={[
                { required: true, message: "Sessions count is required" },
              ]}
            >
              <InputNumber min={1} className="w-full !py-1" />
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Price (VND)
                </span>
              }
              name="price"
              rules={[{ required: true, message: "Price is required" }]}
              className="md:col-span-2"
            >
              <InputNumber
                className="w-full !py-1"
                formatter={(value) =>
                  `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                }
                parser={(value) => value!.replace(/\$\s?|(,*)/g, "")}
                prefix={<DollarOutlined className="text-emerald-500" />}
              />
            </Form.Item>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-outline-variant/30">
            <Button
              onClick={() => setIsModalVisible(false)}
              className="!rounded-lg !h-10 px-6"
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={isCreating || isUpdating}
              className="!rounded-lg !h-10 px-8 !bg-primary hover:!bg-primary/90"
            >
              {editingCourse ? "Update Course" : "Create Course"}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Bulk Create Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2 pb-2 border-b border-outline-variant/30">
            <CopyOutlined className="text-primary" />
            <span className="font-lexend font-bold">Bulk Create Courses</span>
          </div>
        }
        open={isBulkModalVisible}
        onCancel={() => setIsBulkModalVisible(false)}
        footer={null}
        width={700}
        centered
        className="custom-modal"
      >
        <Form
          form={bulkForm}
          layout="vertical"
          onFinish={handleBulkSubmit}
          className="mt-6"
          initialValues={{
            level: "A1",
            duration_weeks: 12,
            total_sessions: 24,
            price: 5000000,
          }}
        >
          <Form.Item
            label={
              <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                Course Names (One per line)
              </span>
            }
            name="names"
            rules={[{ required: true, message: "Please enter course names" }]}
          >
            <TextArea
              rows={6}
              placeholder="e.g.&#10;English Foundation 1&#10;English Foundation 2&#10;English Foundation 3"
            />
          </Form.Item>

          <div className="grid grid-cols-2 gap-x-6">
            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Academic Level
                </span>
              }
              name="level"
              rules={[{ required: true, message: "Level is required" }]}
            >
              <Select placeholder="Select level">
                {["A0", "A1", "A2", "B1", "B2", "C1", "C2"].map((lvl) => (
                  <Option key={lvl} value={lvl}>
                    {lvl}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Price (VND)
                </span>
              }
              name="price"
              rules={[{ required: true, message: "Price is required" }]}
            >
              <InputNumber
                className="w-full"
                formatter={(value) =>
                  `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                }
                parser={(value) => value!.replace(/\$\s?|(,*)/g, "")}
                prefix={<DollarOutlined className="text-emerald-500" />}
              />
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Duration (Weeks)
                </span>
              }
              name="duration_weeks"
              rules={[{ required: true, message: "Duration is required" }]}
            >
              <InputNumber min={1} className="w-full" />
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Total Sessions
                </span>
              }
              name="total_sessions"
              rules={[
                { required: true, message: "Sessions count is required" },
              ]}
            >
              <InputNumber min={1} className="w-full" />
            </Form.Item>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-outline-variant/30">
            <Button
              onClick={() => setIsBulkModalVisible(false)}
              className="!rounded-lg !h-10 px-6"
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={isBulkCreating}
              className="!rounded-lg !h-10 px-8 !bg-primary"
            >
              Generate Courses
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Student Enrollment Confirmation Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2 pb-2 border-b border-outline-variant/30">
            <CheckCircleOutlined className="text-primary" />
            <span className="font-lexend font-bold">Enrollment Request</span>
          </div>
        }
        open={isEnrollModalVisible}
        onCancel={() => setIsEnrollModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsEnrollModalVisible(false)}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={isEnrolling}
            onClick={() => enrollForm.submit()}
            disabled={
              !isLoadingAvailableClasses && availableClasses.length === 0
            }
            className="!bg-primary"
          >
            Confirm Enrollment
          </Button>,
        ]}
        centered
      >
        <div className="py-4">
          <Paragraph>
            You are requesting to enroll in the course:{" "}
            <Text strong>{selectedCourse?.name}</Text>
          </Paragraph>
          <Form form={enrollForm} layout="vertical" onFinish={handleEnrollSubmit}>
            <Form.Item
              label="Class"
              name="classId"
              help="Choose an upcoming class or an ongoing class with no more than 2 completed sessions."
              rules={[{ required: true, message: "Please select a class" }]}
            >
              <Select
                placeholder="Select a class"
                loading={isLoadingAvailableClasses}
                showSearch
                optionFilterProp="children"
                notFoundContent="No eligible classes for this course"
              >
                {availableClasses.map((cls: any) => (
                  <Option key={cls._id} value={cls._id}>
                    {cls.className} ({cls.currentStudents}/{cls.maxStudents}) - {cls.status}
                    {cls.status === "ongoing"
                      ? `, ${cls.completedSessions} sessions completed`
                      : ""}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Form>
          <Paragraph className="text-xs text-on-surface-variant">
            Our academic staff will review your request and contact you for
            placement testing if required. Once approved, your selected class
            will be confirmed.
          </Paragraph>
        </div>
      </Modal>

      <style>{`
        .course-table .ant-table-thead > tr > th {
          background: #f8fafc;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #64748b;
          font-weight: 700;
          border-bottom: 1px solid #e2e8f0;
        }
        .course-table .ant-table-row:hover {
          background-color: #f1f5f9 !important;
        }
        .custom-modal .ant-modal-content {
          border-radius: 16px;
          padding: 24px;
        }
      `}</style>
    </div>
  );
};

export default CoursePage;
