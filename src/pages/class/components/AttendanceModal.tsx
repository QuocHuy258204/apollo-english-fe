import React, { useEffect, useState } from "react";
import {
  Modal,
  Table,
  Button,
  Input,
  Space,
  Avatar,
  Typography,
  message,
  Spin,
  Alert,
} from "antd";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  UserOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import {
  useGetAttendancesByScheduleQuery,
  useBulkRecordAttendanceMutation,
} from "../../../store/api/attendanceApi";

const { Text } = Typography;

interface AttendanceModalProps {
  visible: boolean;
  onCancel: () => void;
  schedule: any;
  students: any[];
}

const AttendanceModal: React.FC<AttendanceModalProps> = ({
  visible,
  onCancel,
  schedule,
  students,
}) => {
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const { data: existingAttendance, isLoading: isFetching } =
    useGetAttendancesByScheduleQuery(schedule?._id, {
      skip: !schedule?._id || !visible,
    });

  const [bulkRecord, { isLoading: isSaving }] =
    useBulkRecordAttendanceMutation();

  useEffect(() => {
    if (visible && students && !isFetching) {
      const initialData = students.map((s: any) => {
        const student = s.studentId;
        const existing = existingAttendance?.data?.attendances?.find(
          (a: any) => (a.studentId?._id || a.studentId) === student._id,
        );

        return {
          studentId: student._id,
          fullName: student.fullName,
          studentCode: student.studentCode,
          avatar: student.avatar,
          status: existing?.status || "present",
          note: existing?.note || "",
        };
      });
      setAttendanceData(initialData);
    }
  }, [visible, students, existingAttendance, isFetching]);

  const handleStatusChange = (studentId: string, status: string) => {
    setAttendanceData((prev) =>
      prev.map((item) =>
        item.studentId === studentId ? { ...item, status } : item,
      ),
    );
  };

  const handleNoteChange = (studentId: string, note: string) => {
    setAttendanceData((prev) =>
      prev.map((item) =>
        item.studentId === studentId ? { ...item, note } : item,
      ),
    );
  };

  const handleSave = async () => {
    try {
      await bulkRecord({
        scheduleId: schedule._id,
        attendances: attendanceData.map((a) => ({
          studentId: a.studentId,
          status: a.status,
          note: a.note,
        })),
      }).unwrap();
      message.success("Attendance saved successfully");
      onCancel();
    } catch (err: any) {
      message.error(err?.data?.message || "Failed to save attendance");
    }
  };

  const columns = [
    {
      title: "STUDENT",
      key: "student",
      render: (_: any, record: any) => (
        <Space>
          <Avatar src={record.avatar} icon={<UserOutlined />} />
          <Space direction="vertical" size={0}>
            <Text strong>{record.fullName}</Text>
            <Text type="secondary" className="text-xs">
              {record.studentCode}
            </Text>
          </Space>
        </Space>
      ),
    },
    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      width: 300,
      render: (status: string, record: any) => (
        <div className="grid grid-cols-2 gap-1.5 w-40">
          {[
            { value: "present", label: "Present", icon: <CheckCircleOutlined />, color: "text-green-500", bg: "bg-green-50" },
            { value: "late", label: "Late", icon: <ClockCircleOutlined />, color: "text-orange-500", bg: "bg-orange-50" },
            { value: "absent", label: "Absent", icon: <CloseCircleOutlined />, color: "text-red-500", bg: "bg-red-50" },
            { value: "excused", label: "Excused", icon: <ExclamationCircleOutlined />, color: "text-blue-500", bg: "bg-blue-50" },
          ].map((item) => (
            <Button
              key={item.value}
              size="small"
              onClick={() => handleStatusChange(record.studentId, item.value)}
              className={`flex items-center justify-center gap-1 !text-[11px] !h-7 !rounded-md transition-all ${
                status === item.value
                  ? `!bg-primary !text-white !border-primary shadow-sm`
                  : `!bg-white !text-slate-600 hover:!border-primary hover:!text-primary`
              }`}
            >
              {item.icon} {item.label}
            </Button>
          ))}
        </div>
      ),
    },
    {
      title: "NOTE",
      dataIndex: "note",
      key: "note",
      render: (note: string, record: any) => (
        <Input
          placeholder="Add a note..."
          value={note}
          onChange={(e) => handleNoteChange(record.studentId, e.target.value)}
          size="small"
          className="!rounded-lg"
        />
      ),
    },
  ];

  return (
    <Modal
      title={
        <div className="flex flex-col">
          <span className="font-lexend text-lg text-primary">
            Attendance Recording
          </span>
          <Text type="secondary" className="text-xs font-normal">
            {schedule &&
              `${dayjs(schedule.date).format("DD MMMM YYYY")} | ${schedule.startTime} - ${schedule.endTime}`}
          </Text>
        </div>
      }
      open={visible}
      onCancel={onCancel}
      width={900}
      centered
      footer={[
        <Button key="cancel" onClick={onCancel} className="!rounded-lg">
          Cancel
        </Button>,
        <Button
          key="save"
          type="primary"
          icon={<SaveOutlined />}
          loading={isSaving}
          onClick={handleSave}
          className="!rounded-lg !bg-primary"
        >
          Save Attendance
        </Button>,
      ]}
      className="attendance-modal"
    >
      <div className="py-4">
        {isFetching ? (
          <div className="flex justify-center py-12">
            <Spin tip="Loading attendance data..." />
          </div>
        ) : students?.length === 0 ? (
          <Alert
            message="No Students"
            description="There are no students enrolled in this class to take attendance for."
            type="warning"
            showIcon
          />
        ) : (
          <Table
            columns={columns}
            dataSource={attendanceData}
            rowKey="studentId"
            pagination={false}
            scroll={{ y: 400 }}
            className="attendance-table"
          />
        )}
      </div>

      <style>{`
        .attendance-table .ant-table-thead > tr > th {
          background: #f8fafc;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #64748b;
          font-weight: 700;
        }
        .attendance-modal .ant-modal-content {
          border-radius: 16px;
        }
        .attendance-modal .ant-radio-button-wrapper-checked:not(.ant-radio-button-wrapper-disabled) {
          background-color: #002855;
          border-color: #002855;
        }
        .attendance-modal .ant-radio-button-wrapper-checked:not(.ant-radio-button-wrapper-disabled)::before {
          background-color: #002855;
        }
      `}</style>
    </Modal>
  );
};

export default AttendanceModal;
