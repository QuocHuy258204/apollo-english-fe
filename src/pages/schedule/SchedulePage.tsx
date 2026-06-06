import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";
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
  DatePicker,
  TimePicker,
  InputNumber,
  message,
  Popconfirm,
  Tooltip,
  Radio,
  Checkbox,
  Pagination,
} from "antd";
import {
  SearchOutlined,
  FilterOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  UserOutlined,
  HomeOutlined,
  CloseCircleOutlined,
  UnorderedListOutlined,
  CopyOutlined,
} from "@ant-design/icons";
import type { TableColumnsType } from "antd";
import dayjs from "dayjs";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import {
  useGetSchedulesQuery,
  useCreateScheduleMutation,
  useUpdateScheduleMutation,
  useDeleteScheduleMutation,
  useCancelScheduleMutation,
  useBulkCreateScheduleMutation,
} from "../../store/api/scheduleApi";
import { useGetClassesQuery } from "../../store/api/classApi";
import { useGetTeachersQuery } from "../../store/api/teacherApi";
import { useGetRoomsQuery } from "../../store/api/roomApi";
import { useDebounce } from "../../hooks/useDebounce";
import { useWindowSize } from "../../hooks/useWindowSize";
import { getDifference } from "../../utils/diff";

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const getNearestScheduleDate = (schedules: any[]) => {
  if (!schedules.length) return null;

  const today = dayjs().startOf("day");
  const scheduleDates = schedules
    .map((schedule) => dayjs(schedule.date))
    .filter((date) => date.isValid());

  const nextSchedule = scheduleDates
    .filter((date) => date.isSame(today, "day") || date.isAfter(today))
    .sort((a, b) => a.valueOf() - b.valueOf())[0];

  if (nextSchedule) return nextSchedule;

  return scheduleDates.sort(
    (a, b) =>
      Math.abs(a.valueOf() - today.valueOf()) -
      Math.abs(b.valueOf() - today.valueOf()),
  )[0];
};

const SchedulePage: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const calendarRef = useRef<FullCalendar>(null);

  const [searchText, setSearchText] = useState("");
  const [classFilter, setClassFilter] = useState<string | undefined>(undefined);
  const [courseFilter, setCourseFilter] = useState<string | undefined>(
    undefined,
  );
  const [teacherFilter, setTeacherFilter] = useState<string | undefined>(
    undefined,
  );
  const [statusFilter, setStatusFilter] = useState<string | undefined>(
    undefined,
  );
  const [dateFilter, setDateFilter] = useState<any>(null);
  const [viewMode, setViewMode] = useState<"list" | "calendar">("calendar");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isBulkModalVisible, setIsBulkModalVisible] = useState(false);
  const [isCancelModalVisible, setIsCancelModalVisible] = useState(false);
  const [cancellingScheduleId, setCancellingScheduleId] = useState<
    string | null
  >(null);
  const [editingSession, setEditingSession] = useState<any>(null);

  const [form] = Form.useForm();
  const [bulkForm] = Form.useForm();
  const [cancelForm] = Form.useForm();
  const debouncedSearch = useDebounce(searchText, 500);

  // Data fetching
  const { data: schedulesData, isLoading: isSchedulesLoading } =
    useGetSchedulesQuery({
      page: viewMode === "list" ? page : 1,
      limit: viewMode === "list" ? pageSize : 1000,
      courseId: courseFilter === "All" ? undefined : courseFilter,
      classId: classFilter === "All" ? undefined : classFilter,
      status: statusFilter === "All" ? undefined : statusFilter,
      teacherId:
        user?.role === "teacher"
          ? undefined
          : teacherFilter === "All"
            ? undefined
            : teacherFilter,
      date: dateFilter ? dateFilter.format("YYYY-MM-DD") : undefined,
      search: debouncedSearch,
      studentId: user?.role === "student" ? undefined : undefined,
    });

  const { data: teachersData } = useGetTeachersQuery({ limit: 100 });
  const { data: roomsData } = useGetRoomsQuery({ limit: 100 });
  const { data: classesData } = useGetClassesQuery({ limit: 100 });

  const [createSchedule, { isLoading: isCreating }] =
    useCreateScheduleMutation();
  const [updateSchedule, { isLoading: isUpdating }] =
    useUpdateScheduleMutation();
  const [deleteSchedule] = useDeleteScheduleMutation();
  const [cancelSchedule, { isLoading: isCancelling }] =
    useCancelScheduleMutation();
  const [bulkCreateSchedule, { isLoading: isBulkCreating }] =
    useBulkCreateScheduleMutation();

  const handleAdd = () => {
    setEditingSession(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (record: any) => {
    setEditingSession(record);
    form.setFieldsValue({
      ...record,
      classId: record.classId?._id || record.classId,
      teacherId: record.teacherId?._id || record.teacherId,
      roomId: record.roomId?._id || record.roomId,
      date: dayjs(record.date),
      timeRange: [
        dayjs(record.startTime, "HH:mm"),
        dayjs(record.endTime, "HH:mm"),
      ],
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteSchedule(id).unwrap();
      message.success("Session deleted successfully");
    } catch (err: any) {
      message.error(err?.data?.message || "Failed to delete session");
    }
  };

  const handleCancelClick = (id: string) => {
    setCancellingScheduleId(id);
    cancelForm.resetFields();
    setIsCancelModalVisible(true);
  };

  const handleCancelSubmit = async (values: any) => {
    if (!cancellingScheduleId) return;
    try {
      await cancelSchedule({
        id: cancellingScheduleId,
        reason: values.reason,
      }).unwrap();
      message.success("Session cancelled successfully");
      setIsCancelModalVisible(false);
    } catch (err: any) {
      message.error(err?.data?.message || "Failed to cancel session");
    }
  };

  const handleDateSelect = (selectInfo: any) => {
    if (user?.role === "student" || user?.role === "teacher") return;

    setEditingSession(null);
    form.resetFields();

    const start = dayjs(selectInfo.start);
    const end = dayjs(selectInfo.end);
    const isAllDay = selectInfo.allDay;

    if (isAllDay) {
      form.setFieldsValue({ date: start });
    } else {
      form.setFieldsValue({
        date: start,
        timeRange: [start, end],
      });
    }

    setIsModalVisible(true);
    selectInfo.view.calendar.unselect();
  };

  const handleSubmit = async (values: any) => {
    try {
      const { timeRange, date, ...rest } = values;
      const formattedValues = {
        ...rest,
        date: date.toISOString(),
        startTime: timeRange[0].format("HH:mm"),
        endTime: timeRange[1].format("HH:mm"),
      };

      if (editingSession) {
        const originalData = {
          ...editingSession,
          classId: editingSession.classId?._id || editingSession.classId,
          teacherId: editingSession.teacherId?._id || editingSession.teacherId,
          roomId: editingSession.roomId?._id || editingSession.roomId,
          date: dayjs(editingSession.date).toISOString(),
          startTime: editingSession.startTime,
          endTime: editingSession.endTime,
        };

        const changedFields = getDifference(formattedValues, originalData);

        if (Object.keys(changedFields).length === 0) {
          message.info("No changes detected");
          setIsModalVisible(false);
          return;
        }

        await updateSchedule({
          id: editingSession._id,
          ...changedFields,
        }).unwrap();
        message.success("Session updated successfully");
      } else {
        await createSchedule(formattedValues).unwrap();
        message.success("Session created successfully");
      }
      setIsModalVisible(false);
    } catch (err: any) {
      message.error(err?.data?.message || "Failed to save session");
    }
  };

  const handleBulkSubmit = async (values: any) => {
    try {
      const { dateRange, timeRange, ...rest } = values;
      const formattedValues = {
        ...rest,
        startDate: dateRange[0].toISOString(),
        endDate: dateRange[1].toISOString(),
        startTime: timeRange[0].format("HH:mm"),
        endTime: timeRange[1].format("HH:mm"),
      };

      await bulkCreateSchedule(formattedValues).unwrap();
      message.success("Bulk sessions created successfully");
      setIsBulkModalVisible(false);
      bulkForm.resetFields();
    } catch (err: any) {
      message.error(err?.data?.message || "Failed to create bulk sessions");
    }
  };

  const handleClassChange = (classId: string) => {
    const selectedClass = classesData?.data?.find(
      (c: any) => c._id === classId,
    );
    if (selectedClass) {
      form.setFieldsValue({
        teacherId: selectedClass.teacherId?._id || selectedClass.teacherId,
        roomId: selectedClass.roomId?._id || selectedClass.roomId,
      });
    }
  };

  const handleBulkClassChange = (classId: string) => {
    const selectedClass = classesData?.data?.find(
      (c: any) => c._id === classId,
    );
    if (selectedClass) {
      bulkForm.setFieldsValue({
        teacherId: selectedClass.teacherId?._id || selectedClass.teacherId,
        roomId: selectedClass.roomId?._id || selectedClass.roomId,
        daysOfWeek: selectedClass.schedule?.dayOfWeek || [],
        dateRange: [
          dayjs(selectedClass.startDate),
          dayjs(selectedClass.endDate),
        ],
      });
    }
  };

  const columns: TableColumnsType<any> = [
    {
      title: "SESSION",
      dataIndex: "sessionNumber",
      key: "sessionNumber",
      width: 80,
      render: (num: number) => <Tag color="blue">#{num}</Tag>,
    },
    {
      title: "CLASS",
      dataIndex: "classId",
      key: "class",
      render: (classObj: any) => (
        <Space direction="vertical" size={0}>
          <Text strong>{classObj?.className || "N/A"}</Text>
          <Text type="secondary" style={{ fontSize: "12px" }}>
            ID: {classObj?._id?.substring(0, 8)}
          </Text>
        </Space>
      ),
    },
    {
      title: "DATE & TIME",
      key: "dateTime",
      render: (_: any, record: any) => (
        <Space direction="vertical" size={0}>
          <Space>
            <CalendarOutlined className="text-primary" />
            <Text>{dayjs(record.date).format("DD MMM YYYY")}</Text>
          </Space>
          <Space>
            <ClockCircleOutlined className="text-secondary" />
            <Text type="secondary">
              {record.startTime} - {record.endTime}
            </Text>
          </Space>
        </Space>
      ),
    },
    {
      title: "TEACHER / ROOM",
      key: "teacherRoom",
      responsive: ["lg"] as any,
      render: (_: any, record: any) => (
        <Space direction="vertical" size={0}>
          <Space>
            <UserOutlined className="text-primary" />
            <Text>{record.teacherId?.fullName || "N/A"}</Text>
          </Space>
          <Space>
            <HomeOutlined className="text-secondary" />
            <Text type="secondary">{record.roomId?.name || "N/A"}</Text>
          </Space>
        </Space>
      ),
    },
    {
      title: "TOPIC / NOTES",
      key: "topic",
      responsive: ["xl"] as any,
      render: (_: any, record: any) => (
        <Tooltip title={record.notes}>
          <Space direction="vertical" size={0}>
            <Text>{record.topic || "No topic set"}</Text>
            {record.notes && (
              <Text type="secondary" ellipsis style={{ maxWidth: 150 }}>
                {record.notes}
              </Text>
            )}
          </Space>
        </Tooltip>
      ),
    },
    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        let color = "blue";
        if (status === "completed") color = "green";
        if (status === "cancelled") color = "red";
        return (
          <Tag
            color={color}
            className="uppercase font-bold text-[10px] !rounded-full px-3"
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
      width: 150,
      render: (_: any, record: any) => (
        <Space size="small">
          <Button
            type="text"
            icon={<EditOutlined className="text-primary" />}
            onClick={() => handleEdit(record)}
            disabled={record.status === "cancelled"}
          />
          {record.status === "scheduled" && (
            <Button
              type="text"
              icon={<CloseCircleOutlined className="text-warning" />}
              onClick={() => handleCancelClick(record._id)}
            />
          )}
          {user?.role === "admin" && (
            <Popconfirm
              title="Delete session?"
              description="Are you sure? This session will be permanently removed."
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

  const events =
    schedulesData?.data?.map((item: any) => ({
      id: item._id,
      title: `${item.classId?.className || "N/A"} (${item.roomId?.name || "N/A"})`,
      start: `${dayjs(item.date).format("YYYY-MM-DD")}T${item.startTime}`,
      end: `${dayjs(item.date).format("YYYY-MM-DD")}T${item.endTime}`,
      extendedProps: item,
      backgroundColor:
        item.status === "completed"
          ? "#10b981"
          : item.status === "cancelled"
            ? "#ef4444"
            : "#002855",
      borderColor: "transparent",
    })) || [];

  const scheduleFocusDate = useMemo(
    () => getNearestScheduleDate(schedulesData?.data || []),
    [schedulesData?.data],
  );

  const { width } = useWindowSize();
  const isMobile = width < 768;

  useEffect(() => {
    if (
      user?.role !== "student" ||
      viewMode !== "calendar" ||
      dateFilter ||
      !scheduleFocusDate ||
      !calendarRef.current
    ) {
      return;
    }

    const calendarApi = calendarRef.current.getApi();
    const targetDate = scheduleFocusDate.toDate();
    const targetTime = targetDate.getTime();
    const { currentStart, currentEnd } = calendarApi.view;
    const isVisible =
      targetTime >= currentStart.getTime() && targetTime < currentEnd.getTime();

    if (!isVisible) {
      calendarApi.gotoDate(targetDate);
    }
  }, [dateFilter, scheduleFocusDate, user?.role, viewMode]);

  return (
    <div className="p-2 md:p-8 space-y-6 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <div>
          <Title level={2} className="!mb-0 font-lexend text-primary">
            {user?.role === "teacher"
              ? "My Teaching Schedule"
              : user?.role === "student"
                ? "My Class Schedule"
                : "Schedule Management"}
          </Title>
          <Text type="secondary">
            {user?.role === "teacher"
              ? "View and manage your upcoming teaching sessions"
              : user?.role === "student"
                ? "View your enrolled class sessions and timings"
                : "Manage class sessions, faculty, and room allocations"}
          </Text>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Radio.Group
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value)}
            className="!bg-surface-container !p-1 !rounded-xl border border-outline-variant/30 w-full sm:w-auto flex"
          >
            <Radio.Button
              value="list"
              className="!rounded-lg border-none flex-1 text-center"
            >
              <Space>
                <UnorderedListOutlined /> List
              </Space>
            </Radio.Button>
            <Radio.Button
              value="calendar"
              className="!rounded-lg border-none flex-1 text-center"
            >
              <Space>
                <CalendarOutlined /> Calendar
              </Space>
            </Radio.Button>
          </Radio.Group>
          {user?.role !== "student" && user?.role !== "teacher" && (
            <div className="flex gap-2">
              <Button
                icon={<CopyOutlined />}
                onClick={() => setIsBulkModalVisible(true)}
                className="!h-11 !rounded-xl border-primary text-primary flex-1 sm:flex-none"
              >
                Bulk
              </Button>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleAdd}
                className="!h-11 !rounded-xl !bg-primary flex-1 sm:flex-none"
              >
                Add
              </Button>
            </div>
          )}
        </div>
      </div>

      <Card className="shadow-sm border-outline-variant/30 overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <Input
            placeholder="Search topic or class..."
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
            placeholder="Class"
            allowClear
            value={classFilter}
            onChange={(value) => {
              setClassFilter(value);
              setPage(1);
            }}
            className="!w-full !h-10"
          >
            {classesData?.data?.map((cls: any) => (
              <Option key={cls._id} value={cls._id}>
                {cls.className}
              </Option>
            ))}
          </Select>
          <DatePicker
            placeholder="Date"
            onChange={(val) => {
              setDateFilter(val);
              setPage(1);
            }}
            value={dateFilter}
            className="!w-full !h-10 !rounded-xl"
          />
          <Select
            placeholder="Status"
            allowClear
            value={statusFilter}
            onChange={(value) => {
              setStatusFilter(value);
              setPage(1);
            }}
            className="!w-full !h-10"
          >
            <Option value="scheduled">Scheduled</Option>
            <Option value="completed">Completed</Option>
            <Option value="cancelled">Cancelled</Option>
          </Select>
          <Button
            onClick={() => {
              setSearchText("");
              setClassFilter(undefined);
              setCourseFilter(undefined);
              setTeacherFilter(undefined);
              setStatusFilter(undefined);
              setDateFilter(null);
              setPage(1);
            }}
            icon={<FilterOutlined />}
            className="!w-full !h-10 !rounded-xl border-slate-200"
          >
            Reset
          </Button>
        </div>

        {viewMode === "list" ? (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block">
              <Table
                columns={columns}
                dataSource={schedulesData?.data}
                loading={isSchedulesLoading}
                rowKey="_id"
                pagination={{
                  current: page,
                  pageSize: pageSize,
                  total: schedulesData?.meta?.total,
                  onChange: (p, s) => {
                    setPage(p);
                    setPageSize(s);
                  },
                  showSizeChanger: true,
                }}
                scroll={{ x: 1000 }}
                className="schedule-table"
              />
            </div>

            {/* Mobile Card View (<= 767px) */}
            <div className="md:hidden space-y-4">
              {isSchedulesLoading ? (
                <div className="py-20 text-center">
                  <Text type="secondary">Loading schedules...</Text>
                </div>
              ) : schedulesData?.data?.length > 0 ? (
                <>
                  {schedulesData.data.map((record: any) => (
                    <Card
                      key={record._id}
                      className="shadow-sm border-slate-100 !rounded-2xl overflow-hidden active:scale-[0.98] transition-transform"
                      onClick={() => handleEdit(record)}
                      styles={{ body: { padding: 16 } }}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex flex-col">
                          <Text className="font-bold text-primary">
                            {record.classId?.className || "N/A"}
                          </Text>
                          <Text type="secondary" className="text-xs">
                            Session #{record.sessionNumber}
                          </Text>
                        </div>
                        <Tag
                          color={
                            record.status === "completed"
                              ? "success"
                              : record.status === "cancelled"
                                ? "error"
                                : "processing"
                          }
                          className="!rounded-full px-2 uppercase text-[9px] font-bold"
                        >
                          {record.status}
                        </Tag>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-xs text-slate-600">
                          <CalendarOutlined className="text-primary" />
                          <span>
                            {dayjs(record.date).format("DD MMM YYYY")}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-600">
                          <ClockCircleOutlined className="text-primary" />
                          <span>
                            {record.startTime} - {record.endTime}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <HomeOutlined className="text-primary" />
                          <span>{record.roomId?.name || "N/A"}</span>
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
                        {record.status === "scheduled" && (
                          <Button
                            type="text"
                            size="small"
                            icon={
                              <CloseCircleOutlined className="text-warning" />
                            }
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCancelClick(record._id);
                            }}
                          />
                        )}
                        {user?.role === "admin" && (
                          <Popconfirm
                            title="Delete session?"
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
                        )}
                      </div>
                    </Card>
                  ))}

                  <div className="pt-4 flex justify-center">
                    <Pagination
                      simple
                      current={page}
                      pageSize={pageSize}
                      total={schedulesData?.meta?.total}
                      onChange={(p) => setPage(p)}
                    />
                  </div>
                </>
              ) : (
                <div className="py-20 text-center">
                  <Text type="secondary">No sessions found</Text>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="calendar-container animate-in slide-in-from-bottom-4 duration-500 overflow-x-auto">
            <FullCalendar
              ref={calendarRef}
              plugins={[
                dayGridPlugin,
                timeGridPlugin,
                interactionPlugin,
                listPlugin,
              ]}
              initialView={isMobile ? "listWeek" : "dayGridMonth"}
              headerToolbar={{
                left: isMobile ? "prev,next" : "prev,next today",
                center: "title",
                right: isMobile
                  ? "listWeek,timeGridDay"
                  : "dayGridMonth,timeGridWeek,timeGridDay,listWeek",
              }}
              events={events}
              eventClick={(info) => {
                if (user?.role !== "student" && user?.role !== "teacher") {
                  handleEdit(info.event.extendedProps);
                }
              }}
              selectable={user?.role !== "student" && user?.role !== "teacher"}
              select={handleDateSelect}
              height="auto"
              eventTimeFormat={{
                hour: "2-digit",
                minute: "2-digit",
                meridiem: false,
                hour12: false,
              }}
              slotMinTime="00:00:00"
              slotMaxTime="24:00:00"
              allDaySlot={false}
              nowIndicator={true}
              themeSystem="standard"
              handleWindowResize={true}
              windowResizeDelay={100}
              eventDisplay="block"
              dayMaxEvents={isMobile ? 2 : 4}
              views={{
                dayGridMonth: {
                  titleFormat: { year: "numeric", month: "short" },
                },
                listWeek: {
                  buttonText: "List",
                },
              }}
            />
          </div>
        )}
      </Card>

      {/* Main Form Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2 pb-2 border-b border-outline-variant/30">
            {editingSession ? (
              <EditOutlined className="text-primary" />
            ) : (
              <PlusOutlined className="text-primary" />
            )}
            <span className="font-lexend font-bold">
              {editingSession ? "Edit Session" : "Create New Session"}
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
                  Class
                </span>
              }
              name="classId"
              rules={[{ required: true, message: "Class is required" }]}
              className="md:col-span-1"
            >
              <Select
                placeholder="Select Class"
                disabled={!!editingSession}
                onChange={handleClassChange}
              >
                {classesData?.data?.map((cls: any) => (
                  <Option key={cls._id} value={cls._id}>
                    {cls.className}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Teacher
                </span>
              }
              name="teacherId"
              rules={[{ required: true, message: "Teacher is required" }]}
              className="md:col-span-1"
            >
              <Select placeholder="Select Teacher" disabled={!!editingSession}>
                {teachersData?.data?.map((tch: any) => (
                  <Option key={tch._id} value={tch._id}>
                    {tch.fullName}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Session Number
                </span>
              }
              name="sessionNumber"
              rules={[
                { required: true, message: "Session number is required" },
              ]}
            >
              <InputNumber
                min={1}
                className="w-full !py-1"
                placeholder="e.g. 1"
                disabled={!!editingSession}
              />
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Room
                </span>
              }
              name="roomId"
              rules={[{ required: true, message: "Room is required" }]}
            >
              <Select placeholder="Select Room">
                {roomsData?.data?.map((room: any) => (
                  <Option key={room._id} value={room._id}>
                    {room.name} ({room.capacity})
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Date
                </span>
              }
              name="date"
              rules={[{ required: true, message: "Date is required" }]}
            >
              <DatePicker className="w-full !py-2" />
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Time Range
                </span>
              }
              name="timeRange"
              rules={[{ required: true, message: "Time range is required" }]}
            >
              <TimePicker.RangePicker
                format="HH:mm"
                className="w-full !py-2"
                minuteStep={15}
              />
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Topic
                </span>
              }
              name="topic"
              className="md:col-span-2"
            >
              <Input placeholder="Lesson topic / objective" className="!py-2" />
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Notes
                </span>
              }
              name="notes"
              className="md:col-span-2"
            >
              <TextArea
                rows={2}
                placeholder="Any special instructions or observations..."
              />
            </Form.Item>

            {editingSession && (
              <Form.Item
                label={
                  <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    Status
                  </span>
                }
                name="status"
                className="md:col-span-2"
              >
                <Select>
                  <Option value="scheduled">Scheduled</Option>
                  <Option value="completed">Completed</Option>
                  <Option value="cancelled">Cancelled</Option>
                </Select>
              </Form.Item>
            )}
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
              {editingSession ? "Update Session" : "Create Session"}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Cancel Reason Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2 pb-2 border-b border-outline-variant/30">
            <CloseCircleOutlined className="text-red-500" />
            <span className="font-lexend font-bold text-red-500">
              Cancel Session
            </span>
          </div>
        }
        open={isCancelModalVisible}
        onCancel={() => setIsCancelModalVisible(false)}
        onOk={() => cancelForm.submit()}
        confirmLoading={isCancelling}
        okText="Confirm Cancellation"
        okButtonProps={{ danger: true, className: "!rounded-lg !h-10 px-6" }}
        cancelButtonProps={{ className: "!rounded-lg !h-10 px-6" }}
        centered
      >
        <Form
          form={cancelForm}
          layout="vertical"
          onFinish={handleCancelSubmit}
          className="mt-6"
        >
          <Form.Item
            label={
              <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                Reason for Cancellation
              </span>
            }
            name="reason"
            rules={[{ required: true, message: "Please provide a reason" }]}
          >
            <TextArea
              rows={3}
              placeholder="e.g. Teacher emergency, public holiday, etc."
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* Bulk Create Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2 pb-2 border-b border-outline-variant/30">
            <CopyOutlined className="text-primary" />
            <span className="font-lexend font-bold">Bulk Create Sessions</span>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Class
                </span>
              }
              name="classId"
              rules={[{ required: true, message: "Class is required" }]}
              className="md:col-span-1"
            >
              <Select
                placeholder="Select Class"
                onChange={handleBulkClassChange}
              >
                {classesData?.data?.map((cls: any) => (
                  <Option key={cls._id} value={cls._id}>
                    {cls.className}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Teacher
                </span>
              }
              name="teacherId"
              rules={[{ required: true, message: "Teacher is required" }]}
              className="md:col-span-1"
            >
              <Select placeholder="Select Teacher">
                {teachersData?.data?.map((tch: any) => (
                  <Option key={tch._id} value={tch._id}>
                    {tch.fullName}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Room
                </span>
              }
              name="roomId"
              rules={[{ required: true, message: "Room is required" }]}
            >
              <Select placeholder="Select Room">
                {roomsData?.data?.map((room: any) => (
                  <Option key={room._id} value={room._id}>
                    {room.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Date Range
                </span>
              }
              name="dateRange"
              rules={[{ required: true, message: "Date range is required" }]}
            >
              <DatePicker.RangePicker className="w-full !py-2" />
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Time Range
                </span>
              }
              name="timeRange"
              rules={[{ required: true, message: "Time range is required" }]}
            >
              <TimePicker.RangePicker
                format="HH:mm"
                className="w-full !py-2"
                minuteStep={15}
              />
            </Form.Item>

            <Form.Item
              label={
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Repeat on Days
                </span>
              }
              name="daysOfWeek"
              rules={[
                { required: true, message: "Please select at least one day" },
              ]}
              className="md:col-span-2"
            >
              <Checkbox.Group className="w-full">
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  <Checkbox value={1}>Mon</Checkbox>
                  <Checkbox value={2}>Tue</Checkbox>
                  <Checkbox value={3}>Wed</Checkbox>
                  <Checkbox value={4}>Thu</Checkbox>
                  <Checkbox value={5}>Fri</Checkbox>
                  <Checkbox value={6}>Sat</Checkbox>
                  <Checkbox value={0}>Sun</Checkbox>
                </div>
              </Checkbox.Group>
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
              className="!rounded-lg !h-10 px-8 !bg-primary hover:!bg-primary/90"
            >
              Generate Sessions
            </Button>
          </div>
        </Form>
      </Modal>

      <style>{`
        .schedule-table .ant-table-thead > tr > th {
          background: #f8fafc;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #64748b;
          font-weight: 700;
        }
        .calendar-container {
          background: white;
          border-radius: 12px;
        }
        .fc .fc-toolbar-title {
          font-family: 'Lexend', sans-serif;
          font-size: 1.25rem;
          color: #002855;
        }
        .fc .fc-button-primary {
          background-color: #002855;
          border-color: #002855;
        }
        .fc .fc-button-primary:hover {
          background-color: #003d82;
          border-color: #003d82;
        }
        .fc .fc-button-active {
          background-color: #ff8928 !important;
          border-color: #ff8928 !important;
        }
      `}</style>
    </div>
  );
};

export default SchedulePage;
