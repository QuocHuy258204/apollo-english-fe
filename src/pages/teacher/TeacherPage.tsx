import React, { useState } from "react";
import {
  Table,
  Input,
  Select,
  Tag,
  Card,
  Pagination,
  Breadcrumb,
  Empty,
  Modal,
  Form,
  Radio,
  message,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { 
  useGetTeachersQuery, 
  useUpdateTeacherMutation, 
  useDeleteTeacherMutation 
} from "../../store/api/teacherApi";
import { useDebounce } from "../../hooks/useDebounce";
import { getDifference } from "../../utils/diff";
import { useAppSelector } from "../../store/hooks";

const { Text } = Typography;

interface TeacherData {
  _id: string;
  userId: string;
  teacherCode: string;
  fullName: string;
  email: string;
  phone: string;
  specialization: string[] | string;
  status: "active" | "inactive" | "on_leave";
}

const TeacherPage: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("All");
  const [status, setStatus] = useState("All");
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<TeacherData | null>(null);
  const [form] = Form.useForm();

  const debouncedSearch = useDebounce(search, 500);

  const { data: teachersData, isLoading } = useGetTeachersQuery({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    specialization: specialization !== "All" ? specialization : undefined,
    status: status !== "All" ? status : undefined,
  });

  const [updateTeacher, { isLoading: isUpdating }] = useUpdateTeacherMutation();
  const [deleteTeacher] = useDeleteTeacherMutation();

  const handleEdit = (record: TeacherData) => {
    setSelectedTeacher(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this teacher?',
      content: 'This action cannot be undone.',
      okText: 'Yes, Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      centered: true,
      onOk: async () => {
        try {
          await deleteTeacher(id).unwrap();
          message.success('Teacher deleted successfully');
        } catch (error) {
          message.error('Failed to delete teacher');
        }
      },
    });
  };

  const handleModalSubmit = async (values: any) => {
    if (!selectedTeacher) return;
    try {
      const changedFields = getDifference(values, selectedTeacher);
      
      if (Object.keys(changedFields).length === 0) {
        message.info('No changes detected');
        setIsModalOpen(false);
        return;
      }

      await updateTeacher({ id: selectedTeacher._id, ...changedFields }).unwrap();
      message.success('Teacher updated successfully');
      setIsModalOpen(false);
    } catch (error) {
      message.error('Failed to update teacher');
    }
  };

  const mockTeachers: TeacherData[] = [
    {
      _id: "1",
      userId: "u1",
      teacherCode: "T-4820",
      fullName: "Sarah Jenkins",
      email: "s.jenkins@apollo.edu.vn",
      phone: "+84 902 334 112",
      specialization: ["IELTS", "Academic Writing"],
      status: "active",
    },
    {
      _id: "2",
      userId: "u2",
      teacherCode: "T-5011",
      fullName: "James Wilson",
      email: "j.wilson@apollo.edu.vn",
      phone: "+84 912 888 009",
      specialization: ["Young Learners"],
      status: "on_leave",
    },
  ];

  const dataSource = teachersData?.success ? teachersData.data : mockTeachers;

  const columns: ColumnsType<TeacherData> = [
    {
      title: "FULL NAME",
      dataIndex: "fullName",
      key: "full_name",
      fixed: "left" as const,
      width: 200,
      render: (text) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-primary font-bold">
            {text
              ?.split(" ")
              .map((n: string) => n[0])
              .join("") || "?"}
          </div>
          <p className="font-bold text-primary !mb-0">{text}</p>
        </div>
      ),
    },
    {
      title: "TEACHER CODE",
      dataIndex: "teacherCode",
      key: "teacherCode",
      responsive: ["sm"] as any,
      render: (text) => (
        <p className="text-xs text-slate-400 font-mono !mb-0">{text}</p>
      ),
    },
    {
      title: "SPECIALIZATION",
      dataIndex: "specialization",
      key: "specialization_list",
      responsive: ["md"] as any,
      render: (specialization: string[] | string) => {
        const specs = Array.isArray(specialization)
          ? specialization
          : typeof specialization === "string"
            ? specialization.split(", ")
            : [];
        return (
          <div className="flex flex-wrap gap-1">
            {specs.map((spec) => (
              <span
                key={spec}
                className="px-2 py-1 bg-primary/5 text-primary text-[10px] font-bold rounded-md uppercase"
              >
                {spec}
              </span>
            ))}
          </div>
        );
      },
    },
    {
      title: "CONTACT",
      key: "contact",
      responsive: ["lg"] as any,
      render: (_, record) => (
        <div>
          <p className="text-sm font-medium text-slate-600 !mb-0">
            {record.email}
          </p>
          <p className="text-xs text-slate-400 !mb-0">{record.phone}</p>
        </div>
      ),
    },
    {
      title: "STATUS",
      key: "status",
      render: (_, record) => {
        const statusConfig = {
          active: {
            color: "bg-emerald-100 text-emerald-700",
            dot: "bg-emerald-500",
            label: "Active",
          },
          inactive: {
            color: "bg-slate-100 text-slate-700",
            dot: "bg-slate-400",
            label: "Inactive",
          },
          on_leave: {
            color: "bg-orange-100 text-orange-700",
            dot: "bg-orange-500",
            label: "On Leave",
          },
        };
        const config = statusConfig[record.status] || statusConfig.inactive;
        return (
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${config.color}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${config.dot} mr-2`}
            ></span>
            {config.label}
          </span>
        );
      },
    },
    {
      title: "ACTIONS",
      key: "actions",
      align: "right",
      fixed: "right" as const,
      width: 100,
      render: (_, record) => (
        <div className="flex justify-end gap-2">
          <button 
            onClick={() => handleEdit(record)}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-50 text-slate-400 hover:bg-primary/5 hover:text-primary transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">edit_note</span>
          </button>
          {user?.role === "admin" && (
            <button 
              onClick={() => handleDelete(record._id)}
              className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">delete</span>
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="p-2 md:p-8 space-y-6 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <div>
          <Breadcrumb
            className="!text-xs !mb-2"
            items={[
              { title: <span className="text-slate-400">Academic</span> },
              {
                title: (
                  <span className="text-primary font-medium">
                    Teacher Management
                  </span>
                ),
              },
            ]}
          />
          <h2 className="font-lexend text-3xl font-bold text-primary">
            Teacher Management
          </h2>
        </div>
      </div>

      {/* Filter and Table Section */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 md:p-6 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
          <div className="relative col-span-1 sm:col-span-2 lg:col-span-2">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              search
            </span>
            <Input
              className="!pl-12 !pr-4 !py-3 !bg-slate-50 !border-slate-200 !rounded-xl focus:!ring-2 focus:!ring-primary/10 focus:!border-primary transition-all text-sm"
              placeholder="Search by name, teacher code, or email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              allowClear
            />
          </div>
          <Select
            className="!w-full !h-[46px] teacher-select"
            defaultValue="All"
            onChange={(value) => {
              setSpecialization(value);
              setPage(1);
            }}
            options={[
              { value: "All", label: "Specialization: All" },
              { value: "IELTS", label: "IELTS Academic" },
              { value: "Young Learners", label: "Young Learners" },
              { value: "Business", label: "Business English" },
            ]}
          />
          <Select
            className="!w-full !h-[46px] teacher-select"
            defaultValue="All"
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            options={[
              { value: "All", label: "Status: All" },
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
              { value: "on_leave", label: "On Leave" },
            ]}
          />
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block">
          <Table
            columns={columns}
            dataSource={dataSource}
            pagination={false}
            loading={isLoading}
            rowKey={(record) => record._id || record.teacherCode}
            scroll={{ x: 1000 }}
            className="teacher-table"
          />
        </div>

        {/* Mobile Card View (<= 767px) */}
        <div className="md:hidden space-y-4 p-4">
          {isLoading ? (
            <div className="py-20 text-center">
              <Text type="secondary">Loading teachers...</Text>
            </div>
          ) : dataSource.length > 0 ? (
            <>
              {dataSource.map((record: any) => (
                <Card
                  key={record._id}
                  className="shadow-sm border-slate-100 !rounded-2xl overflow-hidden active:scale-[0.98] transition-transform"
                  onClick={() => handleEdit(record)}
                  styles={{ body: { padding: 16 } }}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-primary font-bold">
                        {record.fullName
                          ?.split(" ")
                          .map((n: string) => n[0])
                          .join("") || "?"}
                      </div>
                      <div className="flex flex-col">
                        <Text className="font-bold text-primary">
                          {record.fullName}
                        </Text>
                        <Text type="secondary" className="text-[10px] font-mono">
                          {record.teacherCode}
                        </Text>
                      </div>
                    </div>
                    <Tag 
                      color={record.status === "active" ? "success" : record.status === "on_leave" ? "warning" : "default"} 
                      className="!rounded-full px-2 uppercase text-[9px] font-bold"
                    >
                      {record.status?.replace('_', ' ')}
                    </Tag>
                  </div>

                  <div className="flex flex-wrap gap-1 mb-3">
                    {(Array.isArray(record.specialization) ? record.specialization : (record.specialization || "").split(", ")).map((spec: string) => (
                      <span key={spec} className="px-2 py-0.5 bg-primary/5 text-primary text-[9px] font-bold rounded uppercase">
                        {spec}
                      </span>
                    ))}
                  </div>

                  <div className="space-y-1 mb-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="material-symbols-outlined text-[14px]">mail</span>
                      <span>{record.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="material-symbols-outlined text-[14px]">phone</span>
                      <span>{record.phone}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-50 flex justify-end gap-2">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(record);
                      }}
                      className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-50 text-primary transition-all"
                    >
                      <span className="material-symbols-outlined text-[18px]">edit_note</span>
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(record._id);
                      }}
                      className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-50 text-red-500 transition-all"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </Card>
              ))}
              
              <div className="pt-4 flex justify-center">
                <Pagination
                  simple
                  current={page}
                  total={teachersData?.meta?.total || dataSource.length}
                  pageSize={10}
                  onChange={setPage}
                  showSizeChanger={false}
                />
              </div>
            </>
          ) : (
            <div className="py-20 text-center">
              <Empty description="No teachers found" />
            </div>
          )}
        </div>

        {/* Footer for Desktop */}
        <div className="hidden md:flex px-8 py-5 border-t border-slate-100 items-center justify-between">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Showing {dataSource.length > 0 ? (page - 1) * 10 + 1 : 0} to{" "}
            {(page - 1) * 10 + dataSource.length} of{" "}
            {teachersData?.meta?.total || dataSource.length} teachers
          </p>
          <Pagination
            current={page}
            total={teachersData?.meta?.total || dataSource.length}
            pageSize={10}
            onChange={setPage}
            showSizeChanger={false}
            className="custom-pagination"
          />
        </div>
      </div>

      {/* Bottom Bento Section */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="font-lexend text-primary mb-6 flex items-center gap-2">
            <span className="material-symbols-outlined text-orange-500">
              auto_awesome
            </span>
            Teacher Performance Insights
          </h3>
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                  <span className="material-symbols-outlined">trending_up</span>
                </div>
                <div>
                  <p className="text-sm font-bold text-primary !mb-0">
                    High Retention Alert
                  </p>
                  <p className="text-xs text-slate-500 !mb-0">
                    IELTS Specialization has 98% student re-enrollment this quarter.
                  </p>
                </div>
              </div>
              <button className="text-xs font-bold text-primary px-3 py-1 border border-primary/20 rounded-md hover:bg-primary/5">
                View Report
              </button>
            </div>
          </div>
        </div>
        <div className="bg-[#002855] p-6 rounded-2xl shadow-xl flex flex-col justify-between text-white relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="font-lexend text-xl font-bold mb-2">Need Help?</h3>
            <p className="text-white/70 text-sm mb-6">
              Access the Teacher Training Portal for the latest academic guidelines and teaching materials.
            </p>
            <button className="w-full bg-[#ff8928] text-white py-3 rounded-xl font-bold hover:brightness-110 transition-all flex items-center justify-center gap-2">
              <span className="material-symbols-outlined">school</span>
              Open Portal
            </button>
          </div>
          <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/5 rounded-full"></div>
        </div>
      </div>

      <style>{`
        .teacher-select .ant-select-selector {
          background-color: #f8fafc !important;
          border-radius: 0.75rem !important;
          border: 1px solid #e2e8f0 !important;
        }
        .teacher-table .ant-table-thead > tr > th {
          background-color: #f8fafc !important;
          color: #64748b !important;
          font-size: 11px !important;
          font-weight: 700 !important;
          letter-spacing: 0.05em !important;
        }
        .ant-pagination-item-active {
          border-color: #002855 !important;
        }
        .ant-pagination-item-active a {
          color: #002855 !important;
        }
      `}</style>

      {/* Teacher Edit Modal */}
      <Modal
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={700}
        centered
        className="teacher-edit-modal"
        title={null}
        closable={false}
      >
        <div className="bg-white rounded-2xl overflow-hidden flex flex-col">
          <div className="px-8 py-6 flex justify-between items-center border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
                <span className="material-symbols-outlined">edit_note</span>
              </div>
              <h3 className="font-lexend text-xl font-bold text-primary">Edit Teacher Profile</h3>
            </div>
            <button 
              onClick={() => setIsModalOpen(false)}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <Form
            form={form}
            layout="vertical"
            onFinish={handleModalSubmit}
            className="p-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Form.Item label={<span className="font-bold text-slate-700">Teacher Code</span>} name="teacherCode" rules={[{ required: true }]}>
                <Input className="!px-4 !py-3 !rounded-xl" />
              </Form.Item>
              <Form.Item label={<span className="font-bold text-slate-700">Full Name</span>} name="fullName" rules={[{ required: true }]}>
                <Input className="!px-4 !py-3 !rounded-xl" />
              </Form.Item>
              <Form.Item label={<span className="font-bold text-slate-700">Specialization</span>} name="specialization" className="md:col-span-2">
                <Select className="!h-[48px]" options={[{ value: "IELTS", label: "IELTS & Academic" }, { value: "Young Learners", label: "Young Learners" }]} />
              </Form.Item>
              <Form.Item label={<span className="font-bold text-slate-700">Phone</span>} name="phone">
                <Input className="!px-4 !py-3 !rounded-xl" />
              </Form.Item>
              <Form.Item label={<span className="font-bold text-slate-700">Email</span>} name="email">
                <Input className="!px-4 !py-3 !rounded-xl" />
              </Form.Item>
              <Form.Item label={<span className="font-bold text-slate-700">Status</span>} name="status" className="md:col-span-2">
                <Radio.Group className="w-full">
                  <div className="flex gap-2">
                    <Radio.Button value="active" className="flex-1 text-center">Active</Radio.Button>
                    <Radio.Button value="on_leave" className="flex-1 text-center">On Leave</Radio.Button>
                    <Radio.Button value="inactive" className="flex-1 text-center">Inactive</Radio.Button>
                  </div>
                </Radio.Group>
              </Form.Item>
            </div>

            <div className="mt-8 flex justify-end gap-3 pt-6 border-t border-slate-100">
              <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 rounded-xl font-bold border border-slate-200">Cancel</button>
              <button type="submit" disabled={isUpdating} className="px-8 py-2.5 bg-[#ff8928] text-white rounded-xl font-bold">Save Changes</button>
            </div>
          </Form>
        </div>
      </Modal>
    </div>
  );
};

export default TeacherPage;
