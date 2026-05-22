import React, { useState, useEffect, useContext } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { Card, Button, Spin, message, Result, Divider, Row, Col } from "antd";
import {
  CreditCardOutlined,
  CheckCircleOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import axios from "../util/axios.customize";
import { AuthContext } from "../components/context/auth.context";
import "./paymentPage.css";

const PaymentPage = () => {
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { auth } = useContext(AuthContext);
  const [order, setOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);

  useEffect(() => {
    if (!auth?.isAuthenticated) {
      message.warning("Vui lòng đăng nhập để xem đơn hàng");
      navigate("/login", { replace: true });
      return;
    }

    fetchOrderDetail();
  }, [auth?.isAuthenticated]);

  const fetchOrderDetail = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/v1/api/orders/${orderId}`);

      if (response.errorCode === 0) {
        setOrder(response.data);
        setPaymentMethod(response.data.paymentMethod || "COD");
      } else {
        message.error("Failed to load order");
        navigate("/orders");
      }
    } catch (error) {
      message.error(error.message || "Failed to load order");
      navigate("/orders");
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    try {
      setProcessing(true);

      const paymentResponse = await axios.post("/v1/api/payments/process", {
        orderId,
        paymentMethod,
      });

      if (paymentResponse.errorCode === 0) {
        setPaymentStatus({
          success: true,
          data: paymentResponse.data,
        });
        message.success("Payment processed successfully!");
      } else {
        setPaymentStatus({
          success: false,
          message: paymentResponse.message,
        });
        message.error(paymentResponse.message);
      }
    } catch (error) {
      setPaymentStatus({
        success: false,
        message: error.message,
      });
      message.error(error.message || "Payment failed");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="payment-loading">
        <Spin size="large" tip="Loading order..." />
      </div>
    );
  }

  if (!order) {
    return (
      <Result
        status="error"
        title="Order Not Found"
        subTitle="The order you're looking for doesn't exist."
        extra={
          <Button type="primary" onClick={() => navigate("/")}>
            Back to Home
          </Button>
        }
      />
    );
  }

  if (paymentStatus?.success) {
    return (
      <div className="payment-success">
        <Card>
          <Result
            status="success"
            title="Payment Successful"
            subTitle={`Your order #${orderId} has been confirmed. ${
              paymentMethod === "COD"
                ? "Please pay when you receive your package."
                : "Your payment has been processed."
            }`}
            extra={[
              <Button
                key="orders"
                type="primary"
                onClick={() => navigate("/orders")}
              >
                View My Orders
              </Button>,
              <Button key="home" onClick={() => navigate("/")}>
                Continue Shopping
              </Button>,
            ]}
          />

          <Divider />

          <Card title="Order Summary" style={{ marginTop: "20px" }}>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <div className="info-item">
                  <span className="label">Order ID:</span>
                  <span className="value">{orderId}</span>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div className="info-item">
                  <span className="label">Payment Method:</span>
                  <span className="value">{paymentMethod}</span>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div className="info-item">
                  <span className="label">Total Amount:</span>
                  <span className="value" style={{ color: "#ff4d4f" }}>
                    ${order.totalPrice.toFixed(2)}
                  </span>
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div className="info-item">
                  <span className="label">Status:</span>
                  <span className="value">{order.statusName}</span>
                </div>
              </Col>
            </Row>
          </Card>
        </Card>
      </div>
    );
  }

  return (
    <div className="payment-page">
      <Row gutter={[24, 24]}>
        <Col xs={24} sm={24} md={16}>
          <Card title="Payment Method">
            <div className="payment-method">
              <div
                className={`method-card cod ${paymentMethod === "COD" ? "active" : ""}`}
              >
                <CreditCardOutlined className="icon" />
                <h3>Cash on Delivery (COD)</h3>
                <p>Pay when you receive your package</p>
                <Button
                  type={paymentMethod === "COD" ? "primary" : "default"}
                  block
                  onClick={() => setPaymentMethod("COD")}
                >
                  {paymentMethod === "COD" ? "Selected" : "Select"}
                </Button>
              </div>

              <div
                className={`method-card wallet ${paymentMethod === "WALLET" ? "active" : ""}`}
              >
                <CreditCardOutlined className="icon" />
                <h3>E-Wallet</h3>
                <p>Pay using your digital wallet</p>
                <Button
                  type={paymentMethod === "WALLET" ? "primary" : "default"}
                  block
                  onClick={() => setPaymentMethod("WALLET")}
                >
                  {paymentMethod === "WALLET" ? "Selected" : "Select"}
                </Button>
              </div>
            </div>
          </Card>

          <Card title="Order Items" style={{ marginTop: "20px" }}>
            {order.items.map((item) => (
              <div
                key={item.productId._id || item.productId}
                className="item-row"
              >
                <span className="item-name">{item.productName}</span>
                <span className="item-qty">x{item.quantity}</span>
                <span className="item-total">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </Card>
        </Col>

        <Col xs={24} sm={24} md={8}>
          <Card title="Payment Summary">
            <div className="payment-summary">
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>${order.totalPrice.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping:</span>
                <span>Free</span>
              </div>
              <Divider style={{ margin: "12px 0" }} />
              <div className="summary-row total">
                <span>Total:</span>
                <span>${order.totalPrice.toFixed(2)}</span>
              </div>

              <div className="shipping-info">
                <h4>Shipping Address:</h4>
                <p>
                  {order.shippingAddress?.fullName}
                  <br />
                  {order.shippingAddress?.address}
                  <br />
                  {order.shippingAddress?.ward},{" "}
                  {order.shippingAddress?.district}
                  <br />
                  {order.shippingAddress?.city}
                  <br />
                  {order.shippingAddress?.phone}
                </p>
              </div>

              <Button
                type="primary"
                block
                size="large"
                loading={processing}
                icon={
                  processing ? <LoadingOutlined /> : <CheckCircleOutlined />
                }
                onClick={handlePayment}
                disabled={processing}
              >
                {processing ? "Processing..." : "Confirm Payment"}
              </Button>

              <Button
                block
                style={{ marginTop: "10px" }}
                onClick={() => navigate("/orders")}
                disabled={processing}
              >
                Cancel
              </Button>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default PaymentPage;
