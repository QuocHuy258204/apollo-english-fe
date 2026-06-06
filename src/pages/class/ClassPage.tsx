import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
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
  DatePicker,
  Row,
  Col,
  Pagination,
} from "antd";
import {
  SearchOutlined,
  FilterOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  CalendarOutlined,
  TeamOutlined,
  HomeOutlined,
  UserOutlined,
  CopyOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import _ from "lodash";
import {
  useGetClassesQuery,
  useCreateClassMutation,
  useUpdateClassMutation,
  useDeleteClassMutation,
  useBulkCreateClassesMutation,
} from "../../store/api/classApi";
import { useGetCoursesQuery } from "../../store/api/courseApi";
import { useGetTeachersQuery } from "../../store/api/teacherApi";
import { useGetRoomsQuery } from "../../store/api/roomApi";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";
import { useDebounce } from "../../hooks/useDebounce";

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

const ClassPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);

  const [searchText, setSearchText] = useState("");
  const [courseFilter, setCourseFilter] = useState<string | undefined>(
    undefined,
  );
  const [statusFilter, setStatusFilter] = useState<string | undefined>(
    undefined,
  );
  const [teacherFilter, setTeacherFilter] = useState<string | undefined>(
    undefined,
  );
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isBulkModalVisible, setIsBulkModalVisible] = useState(false);
  const [editingClass, setEditingClass] = useState<any>(null);

  const [form] = Form.useForm();
  const [bulkForm] = Form.useForm();
  const debouncedSearch = useDebounce(searchText, 500);

  // Data fetching
  const { data: classesData, isLoading: isClassesLoading } = useGetClassesQuery(
    {
      page,
      limit: pageSize,
      courseId: courseFilter === "All" ? undefined : courseFilter,
      status: statusFilter === "All" ? undefined : statusFilter,
      teacherId:
        user?.role === "teacher"
          ? undefined
          : teacherFilter === "All"
            ? undefined
            : teacherFilter,
      search: debouncedSearch,
      studentId: user?.role === "student" ? undefined : undefined, // Handled by backend for students
    },
  );

  const { data: coursesData } = useGetCoursesQuery({ limit: 100 });
  const { data: teachersData } = useGetTeachersQuery({ limit: 100 });
  const { data: roomsData } = useGetRoomsQuery({ limit: 100 });

  const [createClass, { isLoading: isCreating }] = useCreateClassMutation();
  const [updateClass, { isLoading: isUpdating }] = useUpdateClassMutation();
  const [deleteClass] = useDeleteClassMutation();
  const [bulkCreateClasses, { isLoading: isBulkCreating }] =
    useBulkCreateClassesMutation();

  const handleAdd = () => {
    setEditingClass(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (record: any) => {
    setEditingClass(record);
    form.setFieldsValue({
      ...record,
      courseId: record.courseId?._id || record.courseId,
      teacherId: record.teacherId?._id || record.teacherId,
      roomId: record.roomId?._id || record.roomId,
      dates: [dayjs(record.startDate), dayjs(record.endDate)],
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteClass(id).unwrap();
      message.success("Class deleted successfully");
    } catch (err: any) {
      message.error(err?.data?.message || "Failed to delete class");
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const { dates, ...rest } = values;
      const formattedValues = {
        ...rest,
        startDate: dates[0].toISOString(),
        endDate: dates[1].toISOString(),
      };

      if (editingClass) {
        // Prepare original data for comparison
        const originalData = {
          className: editingClass.className,
          courseId: editingClass.courseId?._id || editingClass.courseId,
          teacherId: editingClass.teacherId?._id || editingClass.teacherId,
          roomId: editingClass.roomId?._id || editingClass.roomId,
          maxStudents: editingClass.maxStudents,
          status: editingClass.status,
          startDate: dayjs(editingClass.startDate).toISOString(),
          endDate: dayjs(editingClass.endDate).toISOString(),
          description: editingClass.description,
        };

        // Filter only changed fields
        const changedFields = _.pickBy(formattedValues, (value, key) => {
          return !_.isEqual(value, (originalData as any)[key]);
        });

        if (_.isEmpty(changedFields)) {
          message.info("No changes detected");
          setIsModalVisible(false);
          return;
        }

        await updateClass({ id: editingClass._id, ...changedFields }).unwrap();
        message.success("Class updated successfully");
      } else {
        await createClass(formattedValues).unwrap();
        message.success("Class created successfully");
      }
      setIsModalVisible(false);
    } catch (err: any) {
      message.error(err?.data?.message || "Failed to save class");
    }
  };

  const handleBulkSubmit = async (values: any) => {
    try {
      const { names, dates, ...rest } = values;
      const classNames = names
        .split("\n")
        .map((n: string) => n.trim())
        .filter((n: string) => n.length > 0);

      if (classNames.length === 0) {
        message.warning("Please enter at least one class name");
        return;
      }

      const classesToCreate = classNames.map((className: string) => ({
        ...rest,
        className,
        startDate: dates[0].toISOString(),
        endDate: dates[1].toISOString(),
        status: "upcoming",
      }));

      await bulkCreateClasses(classesToCreate).unwrap();
      message.success(`${classesToCreate.length} classes created successfully`);
      setIsBulkModalVisible(false);
      bulkForm.resetFields();
    } catch (err: any) {
      message.error(err?.data?.message || "Failed to create bulk classes");
    }
  };

  const columns: any[] = [
    {
      title: "CLASS NAME",
      dataIndex: "className",
      key: "className",
      fixed: "left",
      width: 200,
      render: (text: string, record: any) => {
        const isStudent = user?.role === "student";
        return (
          <div
            className={`flex flex-col ${isStudent ? "" : "cursor-pointer group"}`}
            onClick={() => !isStudent && navigate(`/classes/${record._id}`)}
          >
            <Text
              className={`font-bold transition-colors ${
                isStudent
                  ? "text-on-surface"
                  : "text-primary group-hover:underline"
              }`}
            >
              {text}
            </Text>
            <Text type="secondary" className="text-xs">
              {record.courseId?.name || "No Course"}
            </Text>
          </div>
        );
      },
    },
    {
      title: "TEACHER",
      dataIndex: "teacherId",
      key: "teacher",
      responsive: ["md"],
      render: (teacher: any) => (
        <Space>
          <UserOutlined className="text-primary" />
          <Text>{teacher?.fullName || "Unassigned"}</Text>
        </Space>
      ),
    },
    {
      title: "SCHEDULE",
      key: "schedule",
      responsive: ["lg"],
      render: (_: any, record: any) => (
        <div className="flex flex-col text-xs text-on-surface-variant">
          <div className="flex items-center gap-2">
            <CalendarOutlined className="text-primary" />
            {dayjs(record.startDate).format("DD/MM/YY")} -{" "}
            {dayjs(record.endDate).format("DD/MM/YY")}
          </div>
          <div className="flex items-center gap-2">
            <HomeOutlined className="text-primary" />
            {record.roomId?.name || "No Room"}
          </div>
        </div>
      ),
    },
    {
      title: "ENROLLMENT",
      key: "enrollment",
      responsive: ["sm"],
      render: (_: any, record: any) => (
        <div className="flex flex-col">
          <div className="flex items-center gap-2 font-medium">
            <TeamOutlined className="text-primary" />
            {record.currentStudents} / {record.maxStudents}
          </div>
          <div className="w-24 bg-slate-100 h-1 rounded-full mt-1 overflow-hidden">
            <div
              className="bg-primary h-full transition-all"
              style={{
                width: `${Math.min(100, (record.currentStudents / record.maxStudents) * 100)}%`,
              }}
            />
          </div>
        </div>
      ),
    },
    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        let color = "default";
        if (status === "ongoing") color = "success";
        if (status === "completed") color = "blue";
        if (status === "upcoming") color = "warning";
        if (status === "cancelled") color = "error";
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

  if (user?.role !== "student" && user?.role !== "teacher") {
    columns.push({
      title: "ACTIONS",
      key: "actions",
      fixed: "right" as const,
      width: 120,
      render: (_: any, record: any) => (
        <Space size="small">
          <Button
            type="text"
            icon={<EditOutlined className="text-primary" />}
            onClick={() => handleEdit(record)}
          />
          {user?.role === "admin" && (
            <Popconfirm
              title="Delete class?"
              onConfirm={() => handleDelete(record._id)}
              okText="Yes"
              cancelText="No"
              okButtonProps={{ danger: true }}
            >
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          )}
        </Space>
      ),
    });
  }

  return (
    <div className="p-2 md:p-8 space-y-6 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <div>
          <Title level={2} className="!mb-0 font-lexend text-primary">
            {user?.role === "teacher" ? "My Classes" : "Class Management"}
          </Title>
          <Text type="secondary">
            {user?.role === "teacher"
              ? "View and manage your assigned classes and student progress"
              : "Manage schedules, enrollments, and classroom assignments"}
          </Text>
        </div>
        {user?.role !== "student" && user?.role !== "teacher" && (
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
              className="!h-11 !rounded-xl !bg-primary shadow-md shadow-primary/20"
            >
              Create New Class
            </Button>
          </Space>
        )}
      </div>

      <Card className="shadow-sm border-outline-variant/30">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <Input
            prefix={<SearchOutlined className="text-slate-400" />}
            placeholder="Search classes..."
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setPage(1);
            }}
            className="!w-full !h-10 !rounded-xl border-slate-200"
            allowClear
          />
          <Select
            value={statusFilter}
            onChange={(value) => {
              setStatusFilter(value);
              setPage(1);
            }}
            className="!w-full !h-10"
            placeholder="Status"
          >
            <Option value="All">All Status</Option>
            <Option value="upcoming">Upcoming</Option>
            <Option value="ongoing">Ongoing</Option>
            <Option value="completed">Completed</Option>
            <Option value="cancelled">Cancelled</Option>
          </Select>
          <Select
            value={courseFilter}
            onChange={(value) => {
              setCourseFilter(value);
              setPage(1);
            }}
            className="!w-full !h-10"
            placeholder="Course"
          >
            <Option value="All">All Courses</Option>
            {coursesData?.data?.map((course: any) => (
              <Option key={course._id} value={course._id}>
                {course.name}
              </Option>
            ))}
          </Select>

          {user?.role !== "teacher" && (
            <Select
              value={teacherFilter}
              onChange={(value) => {
                setTeacherFilter(value);
                setPage(1);
              }}
              className="!w-full !h-10"
              placeholder="Teacher"
              allowClear
            >
              <Option value="All">All Teachers</Option>
              {teachersData?.data?.map((teacher: any) => (
                <Option key={teacher._id} value={teacher._id}>
                  {teacher.fullName}
                </Option>
              ))}
            </Select>
          )}
          <Button
            onClick={() => {
              setSearchText("");
              setStatusFilter("All");
              setCourseFilter("All");
              setTeacherFilter("All");
              setPage(1);
            }}
            icon={<FilterOutlined />}
            className="!w-full !h-10 !rounded-xl border-slate-200 hover:!text-primary"
          >
            Reset Filters
          </Button>
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block">
          <Table
            columns={columns}
            dataSource={classesData?.data}
            loading={isClassesLoading}
            rowKey="_id"
            pagination={{
              current: page,
              pageSize: pageSize,
              total: classesData?.meta?.total,
              onChange: (p, s) => {
                setPage(p);
                setPageSize(s);
              },
              showSizeChanger: true,
            }}
            scroll={{ x: 1000 }}
            className="custom-table"
          />
        </div>

        {/* Mobile Card View (<= 767px) */}
        <div className="md:hidden space-y-4">
          {isClassesLoading ? (
            <div className="py-20 text-center">
              <Text type="secondary">Loading classes...</Text>
            </div>
          ) : classesData?.data?.length > 0 ? (
            <>
              {classesData.data.map((record: any) => (
                <Card
                  key={record._id}
                  className="shadow-sm border-slate-100 !rounded-2xl overflow-hidden active:scale-[0.98] transition-transform"
                  onClick={() => navigate(`/classes/${record._id}`)}
                  styles={{ body: { padding: 16 } }}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex flex-col">
                      <Text className="font-bold text-base text-primary">
                        {record.className}
                      </Text>
                      <Text type="secondary" className="text-xs">
                        {record.courseId?.name || "No Course"}
                      </Text>
                    </div>
                    <Tag
                      color={
                        record.status === "ongoing"
                          ? "success"
                          : record.status === "upcoming"
                            ? "warning"
                            : record.status === "completed"
                              ? "blue"
                              : "error"
                      }
                      className="!rounded-full px-2 uppercase text-[9px] font-bold"
                    >
                      {record.status}
                    </Tag>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <UserOutlined className="text-primary" />
                      <span>{record.teacherId?.fullName || "Unassigned"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <CalendarOutlined className="text-primary" />
                      <span>
                        {dayjs(record.startDate).format("DD/MM/YY")} -{" "}
                        {dayjs(record.endDate).format("DD/MM/YY")}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <HomeOutlined className="text-primary" />
                      <span>{record.roomId?.name || "No Room"}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-50 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <TeamOutlined className="text-primary text-xs" />
                      <Text className="text-xs font-medium">
                        {record.currentStudents} / {record.maxStudents} Students
                      </Text>
                    </div>
                    <div className="w-20 bg-slate-100 h-1 rounded-full overflow-hidden">
                      <div
                        className="bg-primary h-full"
                        style={{
                          width: `${Math.min(100, (record.currentStudents / record.maxStudents) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </Card>
              ))}
              
              <div className="pt-4 flex justify-center">
                <Pagination
                  simple
                  current={page}
                  pageSize={pageSize}
                  total={classesData?.meta?.total}
                  onChange={(p) => setPage(p)}
                />
              </div>
            </>
          ) : (
            <div className="py-20 text-center">
              <Text type="secondary">No classes found</Text>
            </div>
          )}
        </div>
      </Card>

      <Modal
        title={
          <div className="flex items-center gap-2 pb-2 border-b border-outline-variant/30">
            {editingClass ? (
              <EditOutlined className="text-primary" />
            ) : (
              <PlusOutlined className="text-primary" />
            )}
            <span className="font-lexend font-bold">
              {editingClass ? "Edit Class" : "Create New Class"}
            </span>
          </div>
        }
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={800}
        centered
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="mt-6"
        >
          <Row gutter={24}>
            <Col span={24}>
              <Form.Item
                label={
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Class Name
                  </span>
                }
                name="className"
                rules={[{ required: true, message: "Class name is required" }]}
              >
                <Input placeholder="e.g. IELTS-2026-001" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label={
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Course
                  </span>
                }
                name="courseId"
                rules={[{ required: true, message: "Please select a course" }]}
              >
                <Select placeholder="Select course" disabled={!!editingClass}>
                  {coursesData?.data?.map((c: any) => (
                    <Option key={c._id} value={c._id}>
                      {c.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label={
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Teacher
                  </span>
                }
                name="teacherId"
                rules={[{ required: true, message: "Please assign a teacher" }]}
              >
                <Select placeholder="Select teacher">
                  {teachersData?.data?.map((t: any) => (
                    <Option key={t._id} value={t._id}>
                      {t.fullName}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label={
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Start & End Date
                  </span>
                }
                name="dates"
                rules={[{ required: true, message: "Dates are required" }]}
              >
                <RangePicker className="w-full" format="DD/MM/YYYY" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label={
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Room
                  </span>
                }
                name="roomId"
              >
                <Select placeholder="Select room">
                  {roomsData?.data?.map((r: any) => (
                    <Option key={r._id} value={r._id}>
                      {r.name} ({r.capacity} seats)
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label={
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Max Students
                  </span>
                }
                name="maxStudents"
                initialValue={20}
              >
                <InputNumber min={1} className="w-full" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label={
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Status
                  </span>
                }
                name="status"
                initialValue="upcoming"
              >
                <Select>
                  <Option value="upcoming">Upcoming</Option>
                  <Option value="ongoing">Ongoing</Option>
                  <Option value="completed">Completed</Option>
                  <Option value="cancelled">Cancelled</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-outline-variant/30">
            <Button
              onClick={() => setIsModalVisible(false)}
              className="!h-10 px-6"
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={isCreating || isUpdating}
              className="!h-10 px-8 !bg-primary"
            >
              {editingClass ? "Update Class" : "Create Class"}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Bulk Create Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2 pb-2 border-b border-outline-variant/30">
            <CopyOutlined className="text-primary" />
            <span className="font-lexend font-bold">Bulk Create Classes</span>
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
        >
          <Form.Item
            label={
              <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                Class Names (One per line)
              </span>
            }
            name="names"
            rules={[{ required: true, message: "Please enter class names" }]}
          >
            <Input.TextArea
              rows={5}
              placeholder="e.g.&#10;IELTS-2026-001&#10;IELTS-2026-002"
            />
          </Form.Item>

          <Row gutter={20}>
            <Col span={12}>
              <Form.Item
                label={
                  <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    Course
                  </span>
                }
                name="courseId"
                rules={[{ required: true, message: "Please select a course" }]}
              >
                <Select placeholder="Select course">
                  {coursesData?.data?.map((c: any) => (
                    <Option key={c._id} value={c._id}>
                      {c.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label={
                  <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    Teacher
                  </span>
                }
                name="teacherId"
                rules={[{ required: true, message: "Please assign a teacher" }]}
              >
                <Select placeholder="Select teacher">
                  {teachersData?.data?.map((t: any) => (
                    <Option key={t._id} value={t._id}>
                      {t.fullName}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label={
                  <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    Start & End Date
                  </span>
                }
                name="dates"
                rules={[{ required: true, message: "Dates are required" }]}
              >
                <RangePicker className="w-full" format="DD/MM/YYYY" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label={
                  <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    Room
                  </span>
                }
                name="roomId"
              >
                <Select placeholder="Select room">
                  {roomsData?.data?.map((r: any) => (
                    <Option key={r._id} value={r._id}>
                      {r.name} ({r.capacity} seats)
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-outline-variant/30">
            <Button
              onClick={() => setIsBulkModalVisible(false)}
              className="!h-10 px-6"
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={isBulkCreating}
              className="!h-10 px-8 !bg-primary"
            >
              Generate Classes
            </Button>
          </div>
        </Form>
      </Modal>

      <style>{`
        .custom-table .ant-table-thead > tr > th {
          background: #f8fafc;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #64748b;
          font-weight: 700;
        }
      `}</style>
    </div>
  );
};

export default ClassPage;
