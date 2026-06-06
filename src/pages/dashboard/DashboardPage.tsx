import React from "react";
import {
  Card,
  Row,
  Col,
  Statistic,
  Typography,
  List,
  Tag,
  Progress,
  Button,
  Skeleton,
  Empty,
} from "antd";
import {
  UserOutlined,
  TeamOutlined,
  BookOutlined,
  VideoCameraOutlined,
  RiseOutlined,
  ArrowUpOutlined,
  BellOutlined,
  NotificationOutlined,
  CheckCircleOutlined,
  CalendarOutlined,
} from "@ant-design/icons";
import { useGetDashboardOverviewQuery } from "../../store/api/reportApi";
import { useGetSchedulesQuery } from "../../store/api/scheduleApi";
import dayjs from "dayjs";

const { Title, Text } = Typography;

const DashboardPage: React.FC = () => {
  const { data: dashboardData, isLoading: isDashboardLoading } =
    useGetDashboardOverviewQuery();
  const { data: schedulesData, isLoading: isSchedulesLoading } =
    useGetSchedulesQuery({
      limit: 5,
      date: dayjs().toISOString(),
      status: "scheduled",
    });

  const stats = dashboardData?.data?.summary || {};
  const performance = dashboardData?.data?.performance || {};
  const enrollments = dashboardData?.data?.enrollments || {};

  const statCards = [
    {
      title: "Total Students",
      value: stats.totalStudents || 0,
      icon: <TeamOutlined />,
      color: "#1890ff",
      bg: "bg-blue-50",
      trend: "8.5%",
      sub: "Active: " + (stats.activeStudents || 0),
    },
    {
      title: "Total Teachers",
      value: stats.totalTeachers || 0,
      icon: <UserOutlined />,
      color: "#52c41a",
      bg: "bg-green-50",
      trend: "2.1%",
      sub: "Current active staff",
    },
    {
      title: "Active Classes",
      value: stats.ongoingClasses || 0,
      icon: <VideoCameraOutlined />,
      color: "#faad14",
      bg: "bg-amber-50",
      trend: "4.3%",
      sub: "Total: " + (stats.totalClasses || 0),
    },
    {
      title: "Avg. Performance",
      value: performance.averageClassScore || 0,
      suffix: "%",
      icon: <RiseOutlined />,
      color: "#eb2f96",
      bg: "bg-pink-50",
      trend: "1.2%",
      sub: "Average across all classes",
    },
  ];

  if (isDashboardLoading) {
    return (
      <div className="p-8 space-y-8">
        <Skeleton active paragraph={{ rows: 4 }} />
        <Row gutter={[24, 24]}>
          {[1, 2, 3, 4].map((i) => (
            <Col xs={24} sm={12} lg={6} key={i}>
              <Card loading />
            </Col>
          ))}
        </Row>
      </div>
    );
  }

  return (
    <div className="p-2 md:p-8 space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <Title level={2} className="!mb-0 font-lexend text-primary">
            Apollo Dashboard
          </Title>
          <Text type="secondary">
            Welcome back! Here's what's happening in your academy today.
          </Text>
        </div>
        <div className="flex gap-3">
          <Button icon={<BellOutlined />} shape="circle" />
          <Button
            type="primary"
            icon={<NotificationOutlined />}
            className="!rounded-lg !bg-primary"
          >
            Announce
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <Row gutter={[24, 24]}>
        {statCards.map((card, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card className="shadow-sm border-outline-variant/30 hover:shadow-md transition-shadow !rounded-2xl overflow-hidden">
              <div className="flex justify-between items-start mb-4">
                <div
                  className={`p-3 rounded-xl ${card.bg} text-[20px]`}
                  style={{ color: card.color }}
                >
                  {card.icon}
                </div>
                <Tag
                  color="success"
                  icon={<ArrowUpOutlined />}
                  className="!rounded-full border-none"
                >
                  {card.trend}
                </Tag>
              </div>
              <Statistic
                title={
                  <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    {card.title}
                  </span>
                }
                value={card.value}
                suffix={card.suffix}
                valueStyle={{
                  fontWeight: 800,
                  fontSize: "28px",
                  color: "#1a1c1e",
                }}
              />
              <div className="mt-2 text-xs text-on-surface-variant">
                {card.sub}
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[24, 24]}>
        {/* Today's Schedule */}
        <Col xs={24} lg={16}>
          <Card
            title={
              <div className="flex items-center gap-2">
                <CalendarOutlined className="text-primary" />
                <span className="font-lexend">Today's Schedule</span>
              </div>
            }
            className="shadow-sm border-outline-variant/30 !rounded-2xl h-full"
            extra={
              <Button type="link" href="/schedules">
                View All
              </Button>
            }
          >
            <List
              loading={isSchedulesLoading}
              dataSource={schedulesData?.data || []}
              locale={{
                emptyText: (
                  <Empty description="No classes scheduled for today" />
                ),
              }}
              renderItem={(item: any) => (
                <List.Item className="!px-0 !py-4 hover:bg-slate-50/50 transition-colors">
                  <List.Item.Meta
                    avatar={
                      <div className="flex flex-col items-center justify-center w-14 h-14 bg-primary/5 rounded-xl border border-primary/10">
                        <span className="text-[10px] font-bold text-primary uppercase">
                          {dayjs(item.date).format("MMM")}
                        </span>
                        <span className="text-xl font-extrabold text-primary leading-none">
                          {dayjs(item.date).format("DD")}
                        </span>
                      </div>
                    }
                    title={
                      <div className="flex justify-between items-center">
                        <Text strong className="text-base text-on-surface">
                          {item.classId?.className}
                        </Text>
                        <Tag color="blue" className="!rounded-full">
                          {item.startTime} - {item.endTime}
                        </Tag>
                      </div>
                    }
                    description={
                      <div className="flex gap-4 mt-1 text-xs">
                        <span className="flex items-center gap-1">
                          <UserOutlined /> {item.teacherId?.fullName}
                        </span>
                        <span className="flex items-center gap-1">
                          <BookOutlined /> {item.topic || "General Session"}
                        </span>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* Quick Insights & Enrollment */}
        <Col xs={24} lg={8}>
          <div className="space-y-6">
            <Card className="shadow-sm border-outline-variant/30 !rounded-2xl !bg-[#002855] text-white overflow-hidden relative">
              <div className="relative z-10">
                <Title level={4} className="!text-white !mb-1">
                  Pending Enrollments
                </Title>
                <Text className="text-white/70 block mb-6">
                  You have new admission requests to review.
                </Text>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-4xl font-black">
                      {enrollments.pendingRequests || 0}
                    </div>
                    <Text className="text-white/60 text-xs uppercase font-bold tracking-widest leading-tight">
                      New
                      <br />
                      Requests
                    </Text>
                  </div>
                  <Button
                    ghost
                    className="!rounded-lg !border-white/30 hover:!bg-white/10"
                  >
                    Manage
                  </Button>
                </div>
              </div>
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/5 rounded-full"></div>
            </Card>

            <Card
              title={
                <div className="flex items-center gap-2">
                  <CheckCircleOutlined className="text-success" />
                  <span className="font-lexend">Academy Goals</span>
                </div>
              }
              className="shadow-sm border-outline-variant/30 !rounded-2xl"
            >
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <Text className="text-xs font-bold text-on-surface-variant uppercase">
                      Student Attendance Rate
                    </Text>
                    <Text className="text-xs font-bold text-primary">92%</Text>
                  </div>
                  <Progress
                    percent={92}
                    strokeColor="#002855"
                    size="small"
                    showInfo={false}
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <Text className="text-xs font-bold text-on-surface-variant uppercase">
                      Revenue Target (Monthly)
                    </Text>
                    <Text className="text-xs font-bold text-success">78%</Text>
                  </div>
                  <Progress
                    percent={78}
                    strokeColor="#52c41a"
                    size="small"
                    showInfo={false}
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <Text className="text-xs font-bold text-on-surface-variant uppercase">
                      Teacher Utilization
                    </Text>
                    <Text className="text-xs font-bold text-warning">65%</Text>
                  </div>
                  <Progress
                    percent={65}
                    strokeColor="#faad14"
                    size="small"
                    showInfo={false}
                  />
                </div>
              </div>
            </Card>
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardPage;
