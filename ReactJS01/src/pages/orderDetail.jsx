import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Card,
  Row,
  Col,
  Tag,
  Button,
  Spin,
  message,
  Divider,
  Timeline,
  Empty,
  Modal,
  Input,
} from "antd";
import { ArrowLeftOutlined, CloseOutlined } from "@ant-design/icons";
import axios from "../util/axios.customize";
import "./orderDetailPage.css";

const OrderDetailPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  useEffect(() => {
    fetchOrderDetail();
  }, []);

  const fetchOrderDetail = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/v1/api/orders/${orderId}`);

      if (response.errorCode === 0) {
        setOrder(response.data);
      } else {
        message.error(response.message || "Failed to load order");
        navigate("/orders");
      }
    } catch (error) {
      message.error(error.message || "Failed to load order");
      navigate("/orders");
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
      4: "Đang giao hàng",
      5: "Đã giao thành công",
      6: "Đã hủy",
    };
    return labels[status] || "Không xác định";
  };

  const getStatusDescription = (status) => {
    const descriptions = {
      1: "Your order has been placed successfully. It will be confirmed within 30 minutes.",
      2: "Your order has been confirmed. The shop is preparing your items.",
      3: "The shop is preparing your items for shipment.",
      4: "Your package is on the way to you.",
      5: "Your package has been delivered successfully.",
      6: "Your order has been cancelled.",
    };
    return descriptions[status] || "";
  };

  const handleCancelOrder = async () => {
    if (!cancelReason.trim()) {
      message.error("Please provide a cancellation reason");
      return;
    }

    try {
      setProcessing(true);
      const response = await axios.post(`/v1/api/orders/${orderId}/cancel`, {
        reason: cancelReason,
      });

      if (response.errorCode === 0) {
        message.success("Order cancelled successfully");
        setOrder(response.data);
        setCancelModalVisible(false);
        setCancelReason("");
      } else {
        message.error(response.message);
      }
    } catch (error) {
      message.error(error.message || "Failed to cancel order");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="order-detail-loading">
        <Spin size="large" tip="Loading order..." />
      </div>
    );
  }

  if (!order) {
    return (
      <Empty
        description="Order not found"
        style={{
          marginTop: "50px",
        }}
      >
        <Button type="primary" onClick={() => navigate("/orders")}>
          Back to Orders
        </Button>
      </Empty>
    );
  }

  const timelineItems = [
    {
      label: "Đơn hàng mới",
      time: order.createdAt,
      status: order.status >= 1,
    },
    {
      label: "Đã xác nhận",
      time: order.confirmedAt,
      status: order.status >= 2,
    },
    {
      label: "Chuẩn bị hàng",
      time: order.createdAt, // Would need separate field in real app
      status: order.status >= 3,
    },
    {
      label: "Đang giao hàng",
      time: order.createdAt, // Would need separate field in real app
      status: order.status >= 4,
    },
    {
      label: "Đã giao thành công",
      time: order.deliveredAt,
      status: order.status === 5,
    },
  ];

  return (
    <div className="order-detail-page">
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate("/orders")}
        style={{ marginBottom: "20px" }}
      >
        Back to Orders
      </Button>

      <Row gutter={[24, 24]}>
        <Col xs={24} md={16}>
          <Card
            title={
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Order #{order._id.slice(-8)}</span>
                <Tag color={getStatusColor(order.status)}>
                  {getStatusLabel(order.status)}
                </Tag>
              </div>
            }
          >
            <div className="status-description">
              <p>{getStatusDescription(order.status)}</p>
            </div>

            <Divider />

            <h3>Order Timeline</h3>
            <Timeline
              items={timelineItems.map((item) => ({
                label: item.label,
                color: item.status ? "green" : "gray",
                dot: item.status ? "✓" : "",
              }))}
            />

            <Divider />

            <h3>Items</h3>
            {order.items.map((item, index) => (
              <div key={index} className="order-item-detail">
                <Row gutter={16}>
                  {item.images && item.images[0] && (
                    <Col xs={6} sm={4}>
                      <img src={item.images[0]} alt={item.productName} />
                    </Col>
                  )}
                  <Col xs={18} sm={20}>
                    <h4>{item.productName}</h4>
                    <p>Quantity: {item.quantity}</p>
                    <p>Price: ${item.price.toFixed(2)}</p>
                    <p className="subtotal">
                      Subtotal: ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </Col>
                </Row>
              </div>
            ))}
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card title="Order Summary">
            <div className="summary-item">
              <span>Order Date:</span>
              <span>{new Date(order.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="summary-item">
              <span>Payment Method:</span>
              <Tag color="orange">{order.paymentMethod}</Tag>
            </div>
            <div className="summary-item">
              <span>Status:</span>
              <Tag color={getStatusColor(order.status)}>
                {getStatusLabel(order.status)}
              </Tag>
            </div>

            <Divider />

            <h4>Shipping Address:</h4>
            <div className="shipping-details">
              <p>
                <strong>{order.shippingAddress?.fullName}</strong>
              </p>
              <p>{order.shippingAddress?.phone}</p>
              <p>{order.shippingAddress?.address}</p>
              <p>
                {order.shippingAddress?.ward}, {order.shippingAddress?.district}
              </p>
              <p>{order.shippingAddress?.city}</p>
            </div>

            <Divider />

            <h4>Price Details:</h4>
            <div className="price-details">
              <div className="price-row">
                <span>Subtotal:</span>
                <span>${order.totalPrice.toFixed(2)}</span>
              </div>
              <div className="price-row">
                <span>Shipping:</span>
                <span>Free</span>
              </div>
              <div className="price-row total">
                <span>Total:</span>
                <span>${order.totalPrice.toFixed(2)}</span>
              </div>
            </div>

            {(order.status === 1 || order.status === 3) && (
              <Button
                block
                danger
                icon={<CloseOutlined />}
                onClick={() => setCancelModalVisible(true)}
                style={{ marginTop: "20px" }}
              >
                Cancel Order
              </Button>
            )}
          </Card>
        </Col>
      </Row>

      <Modal
        title="Cancel Order"
        open={cancelModalVisible}
        onOk={handleCancelOrder}
        onCancel={() => {
          setCancelModalVisible(false);
          setCancelReason("");
        }}
        loading={processing}
      >
        <p>Please provide a reason for cancelling this order:</p>
        <Input.TextArea
          rows={4}
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
          placeholder="Enter your reason here..."
        />
      </Modal>
    </div>
  );
};

export default OrderDetailPage;
