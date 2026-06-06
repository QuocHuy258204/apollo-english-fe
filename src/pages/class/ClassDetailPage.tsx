import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Card,
  Row,
  Col,
  Typography,
  Table,
  Button,
  Tag,
  Space,
  Tabs,
  Avatar,
  message,
  Popconfirm,
  Descriptions,
  Badge,
  Spin,
  Empty,
} from "antd";
import {
  ArrowLeftOutlined,
  UserOutlined,
  BookOutlined,
  CalendarOutlined,
  TeamOutlined,
  HomeOutlined,
  ClockCircleOutlined,
  DeleteOutlined,
  MailOutlined,
  PhoneOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import {
  useGetClassByIdQuery,
  useGetClassStudentsQuery,
  useRemoveStudentMutation,
} from "../../store/api/classApi";
import { useGetSchedulesQuery } from "../../store/api/scheduleApi";
import { useGetAttendancesByClassQuery } from "../../store/api/attendanceApi";
import AttendanceModal from "./components/AttendanceModal";

const { Title, Text } = Typography;
const { TabPane } = Tabs;

const ClassDetailPage: React.FC = () => {
  const { classId } = useParams<{ classId: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("1");
  const calendarRef = useRef<FullCalendar>(null);
  const [attendanceModalVisible, setAttendanceModalVisible] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<any>(null);

  // Fix: Force calendar to resize when tab becomes active
  useEffect(() => {
    if (activeTab === "1" && calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      // Delay slightly to ensure tab animation finishes or DOM is ready
      setTimeout(() => {
        calendarApi.updateSize();
      }, 100);
    }
  }, [activeTab]);

  // API Queries
  const { data: classData, isLoading: isClassLoading } =
    useGetClassByIdQuery(classId);
  const { data: studentsData, isLoading: isStudentsLoading } =
    useGetClassStudentsQuery({
      classId,
      limit: 100,
    });
  const { data: schedulesData } = useGetSchedulesQuery({
      classId,
      limit: 1000,
    });
  const { data: attendanceSummary, isLoading: isAttendanceSummaryLoading } =
    useGetAttendancesByClassQuery({ classId: classId! });

  const [removeStudent, { isLoading: isRemoving }] = useRemoveStudentMutation();

  const handleRemoveStudent = async (studentId: string) => {
    try {
      await removeStudent({ classId, studentId }).unwrap();
      message.success("Student removed from class successfully");
    } catch (err: any) {
      message.error(err?.data?.message || "Failed to remove student");
    }
  };

  if (isClassLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Spin size="large" />
      </div>
    );
  }

  if (!classData?.data) {
    return (
      <div className="p-8">
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate("/classes")}
          className="mb-4"
        >
          Back to Classes
        </Button>
        <Empty description="Class not found" />
      </div>
    );
  }

  const cls = classData.data;

  console.log(schedulesData);

  // Calendar events
  const events =
    schedulesData?.data?.map((item: any) => ({
      id: item._id,
      title: item?.classId?.className || "Untitled Session",
      start: `${dayjs(item.date).format("YYYY-MM-DD")}T${item.startTime}`,
      end: `${dayjs(item.date).format("YYYY-MM-DD")}T${item.endTime}`,
      backgroundColor:
        item.status === "completed"
          ? "#10b981"
          : item.status === "cancelled"
            ? "#ef4444"
            : "#002855",
      borderColor: "transparent",
      extendedProps: item,
    })) || [];

  const studentColumns = [
    {
      title: "STUDENT",
      key: "student",
      render: (_: any, record: any) => (
        <Space>
          <Avatar
            src={record.studentId?.avatar}
            icon={<UserOutlined />}
            className="border-2 border-primary/10"
          />
          <Space direction="vertical" size={0}>
            <Text strong>{record.studentId?.fullName}</Text>
            <Text type="secondary" style={{ fontSize: "12px" }}>
              ID: {record.studentId?.studentCode}
            </Text>
          </Space>
        </Space>
      ),
    },
    {
      title: "CONTACT",
      key: "contact",
      render: (_: any, record: any) => (
        <Space direction="vertical" size={0}>
          <Space size={4}>
            <MailOutlined className="text-slate-400 text-xs" />
            <Text style={{ fontSize: "12px" }}>{record.studentId?.email}</Text>
          </Space>
          <Space size={4}>
            <PhoneOutlined className="text-slate-400 text-xs" />
            <Text style={{ fontSize: "12px" }}>{record.studentId?.phone}</Text>
          </Space>
        </Space>
      ),
    },
    {
      title: "ENROLLED ON",
      dataIndex: "enrolledAt",
      key: "enrolledAt",
      render: (date: string) => dayjs(date).format("DD MMM YYYY"),
    },
    {
      title: "STATUS",
      dataIndex: "enrollmentStatus",
      key: "status",
      render: (status: string) => (
        <Tag
          color={status === "active" ? "green" : "orange"}
          className="uppercase text-[10px] font-bold !rounded-full"
        >
          {status}
        </Tag>
      ),
    },
    {
      title: "ACTIONS",
      key: "actions",
      render: (_: any, record: any) => (
        <Popconfirm
          title="Remove student?"
          description="Are you sure you want to remove this student from the class?"
          onConfirm={() => handleRemoveStudent(record.studentId?._id)}
          okText="Remove"
          cancelText="No"
          okButtonProps={{ danger: true, loading: isRemoving }}
        >
          <Button type="text" danger icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ];

  const handleEventClick = (info: any) => {
    setSelectedSchedule(info.event.extendedProps);
    setAttendanceModalVisible(true);
  };

  const attendanceColumns = [
    {
      title: "SESSION",
      key: "session",
      render: (_: any, record: any) => (
        <Space direction="vertical" size={0}>
          <Text strong>Session {record.scheduleId?.sessionNumber || "N/A"}</Text>
          <Text type="secondary" className="text-xs">
            {dayjs(record.scheduleId?.date).format("DD MMM YYYY")}
          </Text>
        </Space>
      ),
    },
    {
      title: "STUDENT",
      dataIndex: ["studentId", "fullName"],
      key: "student",
    },
    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        let color = "default";
        if (status === "present") color = "green";
        if (status === "absent") color = "red";
        if (status === "late") color = "orange";
        if (status === "excused") color = "blue";
        return (
          <Tag color={color} className="uppercase text-[10px] font-bold !rounded-full">
            {status}
          </Tag>
        );
      },
    },
    {
      title: "NOTE",
      dataIndex: "note",
      key: "note",
      render: (note: string) => note || "-",
    },
  ];

  return (
    <div className="p-2 md:p-8 space-y-6 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate("/classes")}
          className="!rounded-full !w-10 !h-10 flex items-center justify-center border-slate-200 hover:border-primary hover:text-primary transition-all"
        />
        <div>
          <Title level={2} className="!mb-0 font-lexend text-primary">
            {cls.className}
          </Title>
          <div className="flex flex-wrap gap-2 text-xs text-slate-500 mt-1">
            <span>Course: {cls.courseId?.name}</span>
            <span className="hidden sm:inline">|</span>
            <span>Teacher: {cls.teacherId?.fullName}</span>
          </div>
        </div>
      </div>

      <Row gutter={[24, 24]}>
        <Col span={24} lg={8}>
          <Card className="shadow-sm border-outline-variant/30">
            <Title
              level={4}
              className="font-lexend !mb-6 flex items-center gap-2"
            >
              <BookOutlined className="text-primary" />
              Class Information
            </Title>
            <Descriptions column={1} labelStyle={{ fontWeight: "bold" }} size="small">
              <Descriptions.Item label="Class ID">
                <Text copyable className="text-xs">{cls._id}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                <Badge
                  status={cls.status === "active" ? "success" : "default"}
                  text={cls.status.toUpperCase()}
                />
              </Descriptions.Item>
              <Descriptions.Item label="Teacher">
                <Space>
                  <Avatar size="small" icon={<UserOutlined />} />
                  {cls.teacherId?.fullName}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Room">
                <Space>
                  <HomeOutlined className="text-secondary" />
                  {cls.roomId?.name || "No room assigned"}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Schedule">
                <Space>
                  <ClockCircleOutlined className="text-warning" />
                  {cls.schedule?.startTime} - {cls.schedule?.endTime}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Capacity">
                <Space>
                  <TeamOutlined className="text-info" />
                  {cls.currentStudents} / {cls.maxStudents}
                </Space>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col span={24} lg={16}>
          <Card className="shadow-sm border-outline-variant/30 h-full">
            <Tabs
              activeKey={activeTab}
              onChange={setActiveTab}
              className="detail-tabs"
            >
              <TabPane
                tab={
                  <Space>
                    <CalendarOutlined />
                    Schedule
                  </Space>
                }
                key="1"
              >
                <div className="calendar-container mt-4 overflow-x-auto">
                  <FullCalendar
                    ref={calendarRef}
                    plugins={[
                      dayGridPlugin,
                      timeGridPlugin,
                      interactionPlugin,
                      listPlugin,
                    ]}
                    initialView={window.innerWidth < 768 ? "listWeek" : "dayGridMonth"}
                    headerToolbar={{
                      left: "prev,next",
                      center: "title",
                      right: window.innerWidth < 768 ? "listWeek" : "dayGridMonth,timeGridWeek,listWeek",
                    }}
                    events={events}
                    height="auto"
                    themeSystem="standard"
                    nowIndicator={true}
                    eventTimeFormat={{
                      hour: "2-digit",
                      minute: "2-digit",
                      meridiem: false,
                      hour12: false,
                    }}
                    eventClick={handleEventClick}
                  />
                </div>
              </TabPane>
              
              <TabPane
                tab={
                  <Space>
                    <TeamOutlined />
                    Students
                    <Badge
                      count={studentsData?.data?.length}
                      className="ml-1"
                      overflowCount={999}
                      style={{ backgroundColor: "#002855" }}
                    />
                  </Space>
                }
                key="2"
              >
                <div className="mt-4">
                  {/* Desktop Student Table */}
                  <div className="hidden md:block">
                    <Table
                      columns={studentColumns}
                      dataSource={studentsData?.data}
                      loading={isStudentsLoading}
                      rowKey="_id"
                      pagination={{ pageSize: 10 }}
                      className="student-table"
                    />
                  </div>
                  {/* Mobile Student Cards */}
                  <div className="md:hidden space-y-4">
                    {isStudentsLoading ? (
                      <div className="py-10 text-center"><Spin /></div>
                    ) : studentsData?.data?.map((record: any) => (
                      <Card key={record._id} className="shadow-sm border-slate-100 !rounded-xl" styles={{ body: { padding: 12 } }}>
                        <div className="flex justify-between items-center mb-2">
                          <Space>
                            <Avatar src={record.studentId?.avatar} icon={<UserOutlined />} />
                            <div>
                              <div className="font-bold text-primary">{record.studentId?.fullName}</div>
                              <div className="text-[10px] text-slate-400">{record.studentId?.studentCode}</div>
                            </div>
                          </Space>
                          <Tag color={record.enrollmentStatus === "active" ? "green" : "orange"} className="!rounded-full text-[9px] uppercase font-bold">
                            {record.enrollmentStatus}
                          </Tag>
                        </div>
                        <div className="text-xs text-slate-500 mb-3">
                          <div>{record.studentId?.email}</div>
                          <div>{record.studentId?.phone}</div>
                        </div>
                        <div className="flex justify-end">
                          <Popconfirm title="Remove?" onConfirm={() => handleRemoveStudent(record.studentId?._id)}>
                            <Button type="text" danger icon={<DeleteOutlined />} size="small" />
                          </Popconfirm>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              </TabPane>

              <TabPane
                tab={
                  <Space>
                    <CheckCircleOutlined />
                    Attendance
                  </Space>
                }
                key="3"
              >
                <div className="mt-4">
                  <div className="hidden md:block">
                    <Table
                      columns={attendanceColumns}
                      dataSource={attendanceSummary?.data?.attendances}
                      loading={isAttendanceSummaryLoading}
                      rowKey="_id"
                      pagination={{ pageSize: 10 }}
                      className="attendance-table"
                    />
                  </div>
                  <div className="md:hidden space-y-4">
                    {isAttendanceSummaryLoading ? (
                      <div className="py-10 text-center"><Spin /></div>
                    ) : attendanceSummary?.data?.attendances?.map((record: any) => (
                      <Card key={record._id} className="shadow-sm border-slate-100 !rounded-xl" styles={{ body: { padding: 12 } }}>
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex flex-col">
                            <span className="font-bold text-primary">Session {record.scheduleId?.sessionNumber}</span>
                            <span className="text-[10px] text-slate-400">{dayjs(record.scheduleId?.date).format("DD MMM YYYY")}</span>
                          </div>
                          <Tag 
                            color={record.status === "present" ? "green" : record.status === "absent" ? "red" : "orange"} 
                            className="!rounded-full text-[9px] uppercase font-bold"
                          >
                            {record.status}
                          </Tag>
                        </div>
                        <div className="text-sm font-medium text-slate-700">{record.studentId?.fullName}</div>
                        {record.note && <div className="text-xs text-slate-500 italic mt-1">Note: {record.note}</div>}
                      </Card>
                    ))}
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </Card>
        </Col>
      </Row>

      <style>{`
        .detail-tabs .ant-tabs-nav::before {
          border-bottom: 1px solid #f0f0f0;
        }
        .detail-tabs .ant-tabs-tab {
          padding: 12px 0;
          margin-right: 32px;
        }
        .detail-tabs .ant-tabs-tab-active .ant-tabs-tab-btn {
          color: #002855 !important;
          font-weight: 600;
        }
        .detail-tabs .ant-tabs-ink-bar {
          background: #ff8928 !important;
          height: 3px !important;
        }
        .fc .fc-toolbar-title {
          font-size: 1.2rem;
          font-family: 'Lexend', sans-serif;
          color: #002855;
        }
        .fc .fc-button-primary {
          background-color: transparent !important;
          border-color: #f0f0f0 !important;
          color: #64748b !important;
          text-transform: capitalize;
          font-weight: 500;
        }
        .fc .fc-button-primary:hover {
          background-color: #f8fafc !important;
          color: #002855 !important;
        }
        .fc .fc-button-active {
          background-color: #002855 !important;
          border-color: #002855 !important;
          color: white !important;
        }
      `}</style>
      <AttendanceModal
        visible={attendanceModalVisible}
        onCancel={() => setAttendanceModalVisible(false)}
        schedule={selectedSchedule}
        students={studentsData?.data}
      />
    </div>
  );
};

export default ClassDetailPage;
