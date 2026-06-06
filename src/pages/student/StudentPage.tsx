import React, { useState } from "react";
import {
  Table,
  Input,
  Select,
  Button,
  Tag,
  Space,
  Avatar,
  Card,
  Typography,
  Modal,
  Form,
  DatePicker,
  message,
  Popconfirm,
  Pagination,
} from "antd";
import type { TableColumnsType } from "antd";
import {
  SearchOutlined,
  FilterOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined,
  CalendarOutlined,
  IdcardOutlined,
  PhoneOutlined,
  MailOutlined,
  BookOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import {
  useGetStudentsQuery,
  useUpdateStudentMutation,
  useDeleteStudentMutation,
} from "../../store/api/studentApi";
import { useDebounce } from "../../hooks/useDebounce";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";
import { getDifference } from "../../utils/diff";

const { Title, Text } = Typography;
const { Option } = Select;

const StudentPage: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [levelFilter, setLevelFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any>(null);
  
  const [form] = Form.useForm();
  const debouncedSearch = useDebounce(searchText, 500);

  const { data, isLoading } = useGetStudentsQuery({
    page,
    limit: pageSize,
    search: debouncedSearch,
    status: statusFilter,
    level: levelFilter,
  });

  const [updateStudent, { isLoading: isUpdating }] = useUpdateStudentMutation();
  const [deleteStudent] = useDeleteStudentMutation();

  const handleEdit = (record: any) => {
    setEditingStudent(record);
    form.setFieldsValue({
      ...record,
      dateOfBirth: record.dateOfBirth ? dayjs(record.dateOfBirth) : null,
    });
    setIsEditModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteStudent(id).unwrap();
      message.success("Student deleted successfully");
    } catch (err: any) {
      message.error(err?.data?.message || "Failed to delete student");
    }
  };

  const handleUpdate = async (values: any) => {
    try {
      const formattedValues = {
        ...values,
        dateOfBirth: values.dateOfBirth ? values.dateOfBirth.toISOString() : null,
      };

      const originalData = {
        ...editingStudent,
        dateOfBirth: editingStudent.dateOfBirth ? dayjs(editingStudent.dateOfBirth).toISOString() : null,
      };

      const changedFields = getDifference(formattedValues, originalData);

      if (Object.keys(changedFields).length === 0) {
        message.info("No changes detected");
        setIsEditModalVisible(false);
        return;
      }

      await updateStudent({
        id: editingStudent._id,
        ...changedFields,
      }).unwrap();
      message.success("Student updated successfully");
      setIsEditModalVisible(false);
    } catch (err: any) {
      message.error(err?.data?.message || "Failed to update student");
    }
  };

  const columns: TableColumnsType<any> = [
    {
      title: "STUDENT",
      dataIndex: "fullName",
      key: "fullName",
      fixed: "left" as const,
      width: 200,
      render: (text: string, record: any) => (
        <Space size="middle">
          <Avatar
            style={{ backgroundColor: "#1890ff" }}
            icon={<UserOutlined />}
            src={record.avatar}
          />
          <div>
            <div className="font-bold text-on-surface">{text}</div>
            <div className="text-xs text-on-surface-variant">
              {record.studentCode}
            </div>
          </div>
        </Space>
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
      title: "CONTACT",
      dataIndex: "email",
      key: "contact",
      responsive: ["md"] as any,
      render: (_: any, record: any) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-on-surface-variant">
            <MailOutlined className="text-primary" />
            {record.email}
          </div>
          <div className="flex items-center gap-2 text-xs text-on-surface-variant">
            <PhoneOutlined className="text-primary" />
            {record.phone || "No phone"}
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
        if (status === "active") color = "success";
        if (status === "paused") color = "warning";
        if (status === "graduated") color = "processing";
        if (status === "dropped") color = "error";
        return (
          <Tag color={color} className="!rounded-full px-3 uppercase text-[10px] font-bold">
            {status}
          </Tag>
        );
      },
    },
    {
      title: "DOB",
      dataIndex: "dateOfBirth",
      key: "dob",
      responsive: ["lg"] as any,
      render: (date: string) => (date ? dayjs(date).format("DD MMM YYYY") : "-"),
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
              title="Delete student?"
              description="Are you sure you want to delete this student?"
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
            Student Management
          </Title>
          <Text type="secondary">View and manage student profiles and academic levels</Text>
        </div>
      </div>

      <Card className="shadow-sm border-outline-variant/30">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Input
            placeholder="Search students..."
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
            <Option value="paused">Paused</Option>
            <Option value="graduated">Graduated</Option>
            <Option value="dropped">Dropped</Option>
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
            {['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(lvl => (
              <Option key={lvl} value={lvl}>{lvl}</Option>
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
            className="student-table"
          />
        </div>

        {/* Mobile Card View (<= 767px) */}
        <div className="md:hidden space-y-4">
          {isLoading ? (
            <div className="py-20 text-center">
              <Text type="secondary">Loading students...</Text>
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
                    <Space size="middle">
                      <Avatar
                        style={{ backgroundColor: "#1890ff" }}
                        icon={<UserOutlined />}
                        src={record.avatar}
                      />
                      <div className="flex flex-col">
                        <Text className="font-bold text-primary">
                          {record.fullName}
                        </Text>
                        <Text type="secondary" className="text-xs">
                          {record.studentCode}
                        </Text>
                      </div>
                    </Space>
                    <Tag 
                      color={
                        record.status === "active" ? "success" : 
                        record.status === "paused" ? "warning" : 
                        record.status === "graduated" ? "processing" : "error"
                      }
                      className="!rounded-full px-2 uppercase text-[9px] font-bold"
                    >
                      {record.status}
                    </Tag>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <MailOutlined className="text-primary" />
                      <span>{record.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <BookOutlined className="text-primary" />
                      <span>Level: {record.level}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-50 flex justify-end gap-2">
                    <Button
                      type="text"
                      size="small"
                      icon={<EditOutlined className="text-primary" />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(record);
                      }}
                    />
                    <Popconfirm
                      title="Delete student?"
                      onConfirm={(e) => {
                        e?.stopPropagation();
                        handleDelete(record._id);
                      }}
                      okText="Yes"
                      cancelText="No"
                    >
                      <Button
                        type="text"
                        size="small"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </Popconfirm>
                  </div>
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
              <Text type="secondary">No students found</Text>
            </div>
          )}
        </div>
      </Card>

      <Modal
        title={
          <div className="flex items-center gap-2 pb-2 border-b border-outline-variant/30">
            <EditOutlined className="text-primary" />
            <span className="font-lexend font-bold">Edit Student Profile</span>
          </div>
        }
        open={isEditModalVisible}
        onCancel={() => setIsEditModalVisible(false)}
        footer={null}
        width={600}
        centered
        className="custom-modal"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleUpdate}
          className="mt-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
            <Form.Item
              label={<span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Student Code</span>}
              name="studentCode"
            >
              <Input prefix={<IdcardOutlined />} disabled className="!bg-surface-container-low" />
            </Form.Item>

            <Form.Item
              label={<span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Full Name</span>}
              name="fullName"
              rules={[{ required: true, message: "Full name is required" }]}
            >
              <Input prefix={<UserOutlined />} placeholder="Enter full name" />
            </Form.Item>

            <Form.Item
              label={<span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Email Address</span>}
              name="email"
              rules={[{ type: "email", message: "Invalid email format" }]}
            >
              <Input prefix={<MailOutlined />} placeholder="student@apollo.edu.vn" />
            </Form.Item>

            <Form.Item
              label={<span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Phone Number</span>}
              name="phone"
            >
              <Input prefix={<PhoneOutlined />} placeholder="090 XXX XXXX" />
            </Form.Item>

            <Form.Item
              label={<span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Date of Birth</span>}
              name="dateOfBirth"
            >
              <DatePicker className="w-full" prefix={<CalendarOutlined />} format="DD/MM/YYYY" />
            </Form.Item>

            <Form.Item
              label={<span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Academic Level</span>}
              name="level"
            >
              <Select>
                {['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(lvl => (
                  <Option key={lvl} value={lvl}>{lvl}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label={<span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Status</span>}
              name="status"
              className="md:col-span-2"
            >
              <Select>
                <Option value="active">Active</Option>
                <Option value="paused">Paused</Option>
                <Option value="graduated">Graduated</Option>
                <Option value="dropped">Dropped</Option>
              </Select>
            </Form.Item>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-outline-variant/30">
            <Button onClick={() => setIsEditModalVisible(false)} className="!rounded-lg">
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={isUpdating}
              className="!rounded-lg !bg-primary hover:!bg-primary/90"
            >
              Save Changes
            </Button>
          </div>
        </Form>
      </Modal>

      <style>{`
        .student-table .ant-table-thead > tr > th {
          background: #f8fafc;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #64748b;
          font-weight: 700;
          border-bottom: 1px solid #e2e8f0;
        }
        .student-table .ant-table-row:hover {
          background-color: #f1f5f9 !important;
        }
        .custom-modal .ant-modal-content {
          border-radius: 16px;
          padding: 24px;
        }
        .custom-modal .ant-modal-header {
          margin-bottom: 16px;
        }
      `}</style>
    </div>
  );
};

export default StudentPage;
