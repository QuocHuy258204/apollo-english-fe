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
  Pagination,
} from "antd";
import {
  SearchOutlined,
  FilterOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  HomeOutlined,
  TeamOutlined,
  EnvironmentOutlined,
  CopyOutlined,
} from "@ant-design/icons";
import {
  useGetRoomsQuery,
  useCreateRoomMutation,
  useUpdateRoomMutation,
  useDeleteRoomMutation,
  useBulkCreateRoomsMutation,
} from "../../store/api/roomApi";
import { useDebounce } from "../../hooks/useDebounce";
import { getDifference } from "../../utils/diff";
import { useAppSelector } from "../../store/hooks";

const { Title, Text } = Typography;
const { Option } = Select;

const RoomPage: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isBulkModalVisible, setIsBulkModalVisible] = useState(false);
  const [editingRoom, setEditingRoom] = useState<any>(null);
  
  const [form] = Form.useForm();
  const [bulkForm] = Form.useForm();
  const debouncedSearch = useDebounce(searchText, 500);

  const { data, isLoading } = useGetRoomsQuery({
    page,
    limit: pageSize,
    status: statusFilter !== "All" ? statusFilter : undefined,
    search: debouncedSearch,
  });

  const [createRoom, { isLoading: isCreating }] = useCreateRoomMutation();
  const [updateRoom, { isLoading: isUpdating }] = useUpdateRoomMutation();
  const [deleteRoom] = useDeleteRoomMutation();
  const [bulkCreateRooms, { isLoading: isBulkCreating }] = useBulkCreateRoomsMutation();

  const handleAdd = () => {
    setEditingRoom(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (record: any) => {
    setEditingRoom(record);
    form.setFieldsValue(record);
    setIsModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteRoom(id).unwrap();
      message.success("Room deleted successfully");
    } catch (err: any) {
      message.error(err?.data?.message || "Failed to delete room");
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editingRoom) {
        const changedFields = getDifference(values, editingRoom);
        
        if (Object.keys(changedFields).length === 0) {
          message.info("No changes detected");
          setIsModalVisible(false);
          return;
        }

        await updateRoom({ id: editingRoom._id, ...changedFields }).unwrap();
        message.success("Room updated successfully");
      } else {
        await createRoom(values).unwrap();
        message.success("Room created successfully");
      }
      setIsModalVisible(false);
    } catch (err: any) {
      message.error(err?.data?.message || "Failed to save room");
    }
  };

  const handleBulkSubmit = async (values: any) => {
    try {
      const { names, capacity, location } = values;
      const roomNames = names.split('\n').map((n: string) => n.trim()).filter((n: string) => n.length > 0);
      
      if (roomNames.length === 0) {
        message.warning("Please enter at least one room name");
        return;
      }

      const roomsToCreate = roomNames.map((name: string) => ({
        name,
        capacity,
        location,
        status: 'available'
      }));

      await bulkCreateRooms(roomsToCreate).unwrap();
      message.success(`${roomsToCreate.length} rooms created successfully`);
      setIsBulkModalVisible(false);
      bulkForm.resetFields();
    } catch (err: any) {
      message.error(err?.data?.message || "Failed to create bulk rooms");
    }
  };

  const columns = [
    {
      title: "ROOM NAME",
      dataIndex: "name",
      key: "name",
      fixed: "left" as const,
      width: 150,
      render: (text: string) => (
        <Space>
          <HomeOutlined className="text-primary" />
          <Text className="font-bold text-on-surface">{text}</Text>
        </Space>
      ),
    },
    {
      title: "CAPACITY",
      dataIndex: "capacity",
      key: "capacity",
      responsive: ["md"] as any,
      render: (capacity: number) => (
        <Space>
          <TeamOutlined className="text-primary" />
          <Text>{capacity} Seats</Text>
        </Space>
      ),
    },
    {
      title: "LOCATION",
      dataIndex: "location",
      key: "location",
      responsive: ["lg"] as any,
      render: (location: string) => (
        <Space>
          <EnvironmentOutlined className="text-primary" />
          <Text>{location || "Not specified"}</Text>
        </Space>
      ),
    },
    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        let color = "default";
        if (status === "available") color = "success";
        if (status === "under_maintenance") color = "warning";
        if (status === "unavailable") color = "error";
        return (
          <Tag color={color} className="!rounded-full px-3 uppercase text-[10px] font-bold">
            {status?.replace('_', ' ')}
          </Tag>
        );
      },
    },
    {
      title: "ACTIONS",
      key: "actions",
      fixed: "right" as const,
      width: 120,
      render: (_: any, record: any) => (
        <Space size="small">
          {user?.role === 'admin' && (
            <>
              <Button
                type="text"
                icon={<EditOutlined className="text-primary" />}
                onClick={() => handleEdit(record)}
              />
              <Popconfirm
                title="Delete room?"
                onConfirm={() => handleDelete(record._id)}
                okText="Yes"
                cancelText="No"
                okButtonProps={{ danger: true }}
              >
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                />
              </Popconfirm>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="p-2 md:p-8 space-y-6 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <div>
          <Title level={2} className="!mb-0 font-lexend text-primary">
            Room Management
          </Title>
          <Text type="secondary">Manage classroom facilities, capacities and availability</Text>
        </div>
        {user?.role === 'admin' && (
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
              Add New Room
            </Button>
          </Space>
        )}
      </div>

      <Card className="shadow-sm border-outline-variant/30">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <Input
            placeholder="Search rooms..."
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
            placeholder="Status"
          >
            <Option value="All">All Statuses</Option>
            <Option value="available">Available</Option>
            <Option value="under_maintenance">Maintenance</Option>
            <Option value="unavailable">Unavailable</Option>
          </Select>
          <Button 
            onClick={() => {
              setSearchText("");
              setStatusFilter("All");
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
            }}
            scroll={{ x: 1000 }}
            className="custom-table"
          />
        </div>

        {/* Mobile Card View (<= 767px) */}
        <div className="md:hidden space-y-4">
          {isLoading ? (
            <div className="py-20 text-center">
              <Text type="secondary">Loading rooms...</Text>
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
                        {record.location || "No location specified"}
                      </Text>
                    </div>
                    <Tag 
                      color={record.status === "available" ? "success" : record.status === "under_maintenance" ? "warning" : "error"} 
                      className="!rounded-full px-2 uppercase text-[9px] font-bold"
                    >
                      {record.status?.replace('_', ' ')}
                    </Tag>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-600 mb-4">
                    <TeamOutlined className="text-primary" />
                    <span>Capacity: {record.capacity} Seats</span>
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
                      title="Delete room?"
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
              <Text type="secondary">No rooms found</Text>
            </div>
          )}
        </div>
      </Card>

      <Modal
        title={
          <div className="flex items-center gap-2 pb-2 border-b border-outline-variant/30">
            {editingRoom ? <EditOutlined className="text-primary" /> : <PlusOutlined className="text-primary" />}
            <span className="font-lexend font-bold">{editingRoom ? "Edit Room" : "Create New Room"}</span>
          </div>
        }
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={600}
        centered
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="mt-6"
        >
          <Form.Item
            label={<span className="text-xs font-bold uppercase tracking-wider">Room Name</span>}
            name="name"
            rules={[{ required: true, message: "Room name is required" }]}
          >
            <Input placeholder="e.g. Room 101" />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              label={<span className="text-xs font-bold uppercase tracking-wider">Capacity</span>}
              name="capacity"
              rules={[{ required: true, message: "Capacity is required" }]}
            >
              <InputNumber min={1} className="w-full" placeholder="e.g. 20" />
            </Form.Item>

            <Form.Item
              label={<span className="text-xs font-bold uppercase tracking-wider">Status</span>}
              name="status"
              initialValue="available"
            >
              <Select>
                <Option value="available">Available</Option>
                <Option value="under_maintenance">Under Maintenance</Option>
                <Option value="unavailable">Unavailable</Option>
              </Select>
            </Form.Item>
          </div>

          <Form.Item
            label={<span className="text-xs font-bold uppercase tracking-wider">Location</span>}
            name="location"
          >
            <Input placeholder="e.g. Building A, 1st Floor" />
          </Form.Item>

          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-outline-variant/30">
            <Button onClick={() => setIsModalVisible(false)} className="!h-10 px-6">
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={isCreating || isUpdating}
              className="!h-10 px-8 !bg-primary"
            >
              {editingRoom ? "Update Room" : "Create Room"}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Bulk Create Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2 pb-2 border-b border-outline-variant/30">
            <CopyOutlined className="text-primary" />
            <span className="font-lexend font-bold">Bulk Create Rooms</span>
          </div>
        }
        open={isBulkModalVisible}
        onCancel={() => setIsBulkModalVisible(false)}
        footer={null}
        width={500}
        centered
        className="custom-modal"
      >
        <Form
          form={bulkForm}
          layout="vertical"
          onFinish={handleBulkSubmit}
          className="mt-6"
          initialValues={{
            capacity: 20,
          }}
        >
          <Form.Item
            label={<span className="text-xs font-bold uppercase tracking-wider">Room Names (One per line)</span>}
            name="names"
            rules={[{ required: true, message: "Please enter room names" }]}
          >
            <Input.TextArea rows={6} placeholder="e.g.&#10;Room 101&#10;Room 102&#10;Room 103" />
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-bold uppercase tracking-wider">Default Capacity</span>}
            name="capacity"
            rules={[{ required: true, message: "Capacity is required" }]}
          >
            <InputNumber min={1} className="w-full" placeholder="e.g. 20" />
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-bold uppercase tracking-wider">Default Location</span>}
            name="location"
          >
            <Input placeholder="e.g. Building A, Floor 1" />
          </Form.Item>

          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-outline-variant/30">
            <Button onClick={() => setIsBulkModalVisible(false)} className="!h-10 px-6">
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={isBulkCreating}
              className="!h-10 px-8 !bg-primary"
            >
              Generate Rooms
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

export default RoomPage;
