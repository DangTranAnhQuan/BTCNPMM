import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  Table,
  Empty,
  Spin,
  Button,
  Tag,
  message,
  Space,
  Input,
  Select,
} from "antd";
import { EyeOutlined, CloseOutlined } from "@ant-design/icons";
import axios from "../util/axios.customize";
import { AuthContext } from "../components/context/auth.context";
import "./orderHistoryPage.css";

const OrderHistoryPage = () => {
  const navigate = useNavigate();
  const { auth } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!auth?.isAuthenticated) {
      message.warning("Vui lòng đăng nhập để xem lịch sử đơn hàng");
      navigate("/login", { replace: true });
      return;
    }

    fetchOrders();
  }, [auth?.isAuthenticated, filterStatus]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      let url = "/v1/api/orders";
      if (filterStatus) {
        url += `?status=${filterStatus}`;
      }

      const response = await axios.get(url);
      if (response.errorCode === 0) {
        setOrders(response.data);
      } else {
        message.error("Failed to fetch orders");
      }
    } catch (error) {
      message.error(error.message || "Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      1: "blue",
      2: "cyan",
      3: "orange",
      4: "purple",
      5: "green",
      6: "red",
    };
    return colors[status] || "default";
  };

  const getStatusLabel = (status) => {
    const labels = {
      1: "Đơn hàng mới",
      2: "Đã xác nhận",
      3: "Chuẩn bị hàng",
      4: "Đang giao",
      5: "Đã giao",
      6: "Đã hủy",
    };
    return labels[status] || "Không xác định";
  };

  const handleCancelOrder = async (orderId) => {
    if (window.confirm("Are you sure you want to cancel this order?")) {
      try {
        const response = await axios.post(`/v1/api/orders/${orderId}/cancel`, {
          reason: "User cancelled",
        });

        if (response.errorCode === 0) {
          message.success("Order cancelled successfully");
          fetchOrders();
        } else {
          message.error(response.message);
        }
      } catch (error) {
        message.error(error.message || "Failed to cancel order");
      }
    }
  };

  const columns = [
    {
      title: "Order ID",
      dataIndex: "_id",
      key: "_id",
      render: (id) => <span className="order-id">{id.slice(-8)}</span>,
      width: 100,
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => new Date(date).toLocaleDateString(),
      width: 120,
    },
    {
      title: "Items",
      dataIndex: "items",
      key: "items",
      render: (items) => <span>{items.length} item(s)</span>,
      width: 80,
    },
    {
      title: "Total",
      dataIndex: "totalPrice",
      key: "totalPrice",
      render: (price) => <span className="price">${price.toFixed(2)}</span>,
      width: 100,
    },
    {
      title: "Payment",
      dataIndex: "paymentMethod",
      key: "paymentMethod",
      render: (method) => (
        <Tag color={method === "COD" ? "orange" : "blue"}>{method}</Tag>
      ),
      width: 100,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={getStatusColor(status)}>{getStatusLabel(status)}</Tag>
      ),
      width: 130,
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/order-detail/${record._id}`)}
          >
            View
          </Button>
          {(record.status === 1 || record.status === 3) && (
            <Button
              type="link"
              danger
              icon={<CloseOutlined />}
              onClick={() => handleCancelOrder(record._id)}
            >
              Cancel
            </Button>
          )}
        </Space>
      ),
      width: 150,
    },
  ];

  const filteredOrders = orders.filter((order) => {
    if (!searchTerm) return true;
    return (
      order._id.includes(searchTerm) ||
      order.shippingAddress?.fullName
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase())
    );
  });

  if (loading && orders.length === 0) {
    return (
      <div className="order-history-loading">
        <Spin size="large" tip="Loading orders..." />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="order-history-empty">
        <Empty
          description="No orders yet"
          style={{
            marginTop: "50px",
          }}
        >
          <Button type="primary" onClick={() => navigate("/products")}>
            Start Shopping
          </Button>
        </Empty>
      </div>
    );
  }

  return (
    <div className="order-history-page">
      <Card title="Order History">
        <Space
          direction="vertical"
          style={{ width: "100%", marginBottom: "20px" }}
        >
          <Space>
            <Input.Search
              placeholder="Search by order ID or name"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: "250px" }}
            />
            <Select
              placeholder="Filter by status"
              style={{ width: "200px" }}
              allowClear
              value={filterStatus}
              onChange={setFilterStatus}
            >
              <Select.Option value={1}>New Order</Select.Option>
              <Select.Option value={2}>Confirmed</Select.Option>
              <Select.Option value={3}>Preparing</Select.Option>
              <Select.Option value={4}>In Delivery</Select.Option>
              <Select.Option value={5}>Delivered</Select.Option>
              <Select.Option value={6}>Cancelled</Select.Option>
            </Select>
          </Space>
        </Space>

        <Table
          dataSource={filteredOrders}
          columns={columns}
          loading={loading}
          rowKey="_id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} orders`,
          }}
        />
      </Card>
    </div>
  );
};

export default OrderHistoryPage;
