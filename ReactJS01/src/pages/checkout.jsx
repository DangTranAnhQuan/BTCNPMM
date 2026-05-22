import React, { useState, useEffect, useContext } from "react";
import { useCart } from "../components/context/cart.context";
import { AuthContext } from "../components/context/auth.context";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Card,
  Form,
  Input,
  Button,
  Row,
  Col,
  Radio,
  Spin,
  message,
  Divider,
} from "antd";
import axios from "../util/axios.customize";
import "./checkoutPage.css";

const CheckoutPage = () => {
  const { cart, clearCart } = useCart();
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const buyNow = location.state?.buyNow;
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("COD");

  useEffect(() => {
    if (!auth?.isAuthenticated) {
      message.warning("Vui lòng đăng nhập để thanh toán đơn hàng");
      navigate("/login", {
        state: { redirectTo: "/checkout", buyNow },
        replace: true,
      });
      return;
    }

    if (!buyNow && (!cart || cart.items.length === 0)) {
      message.warning("Your cart is empty");
      navigate("/cart");
      return;
    }

    fetchPaymentMethods();
  }, []);

  const fetchPaymentMethods = async () => {
    try {
      const response = await axios.get("/v1/api/payment-methods");
      if (response.errorCode === 0) {
        setPaymentMethods(response.data);
      }
    } catch (error) {
      console.error("Fetch payment methods error:", error);
    }
  };

  const handleSubmit = async (values) => {
    try {
      setLoading(true);

      // Create order
      const orderData = {
        shippingAddress: {
          fullName: values.fullName,
          phone: values.phone,
          address: values.address,
          city: values.city,
          district: values.district,
          ward: values.ward,
        },
        paymentMethod: selectedPaymentMethod,
        notes: values.notes,
      };

      // If buyNow, include items in the request so backend will create from items
      if (buyNow?.items) {
        orderData.items = buyNow.items.map((it) => ({
          productId: it.productId,
          quantity: it.quantity,
          price: it.price,
        }));
      }

      const orderResponse = await axios.post("/v1/api/orders", orderData);

      if (orderResponse.errorCode === 0) {
        const orderId = orderResponse.data._id;
        message.success("Order created successfully");

        // Navigate to payment page
        navigate(`/payment/${orderId}`, {
          state: {
            order: orderResponse.data,
            paymentMethod: selectedPaymentMethod,
          },
        });
      } else {
        message.error(orderResponse.message);
      }
    } catch (error) {
      message.error(error.message || "Failed to create order");
      console.error("Create order error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!cart || cart.items.length === 0) {
    return <Spin />;
  }

  return (
    <div className="checkout-page">
      <Row gutter={[24, 24]}>
        <Col xs={24} sm={24} md={16}>
          <Card title="Shipping Address">
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              autoComplete="off"
            >
              <Form.Item
                label="Full Name"
                name="fullName"
                rules={[
                  {
                    required: true,
                    message: "Please input your full name!",
                  },
                ]}
              >
                <Input placeholder="John Doe" />
              </Form.Item>

              <Form.Item
                label="Phone"
                name="phone"
                rules={[
                  {
                    required: true,
                    message: "Please input your phone number!",
                  },
                  {
                    pattern: /^[0-9]{10,}$/,
                    message: "Please input a valid phone number!",
                  },
                ]}
              >
                <Input placeholder="0123456789" />
              </Form.Item>

              <Form.Item
                label="Address"
                name="address"
                rules={[
                  {
                    required: true,
                    message: "Please input your address!",
                  },
                ]}
              >
                <Input.TextArea placeholder="123 Main Street" rows={3} />
              </Form.Item>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="City"
                    name="city"
                    rules={[
                      {
                        required: true,
                        message: "Please select city!",
                      },
                    ]}
                  >
                    <Input placeholder="Ha Noi" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="District"
                    name="district"
                    rules={[
                      {
                        required: true,
                        message: "Please select district!",
                      },
                    ]}
                  >
                    <Input placeholder="Thanh Xuan" />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                label="Ward"
                name="ward"
                rules={[
                  {
                    required: true,
                    message: "Please select ward!",
                  },
                ]}
              >
                <Input placeholder="Ward 1" />
              </Form.Item>

              <Form.Item label="Notes" name="notes">
                <Input.TextArea
                  placeholder="Special instructions for delivery"
                  rows={3}
                />
              </Form.Item>

              <Divider />

              <Form.Item label="Payment Method">
                <Radio.Group
                  value={selectedPaymentMethod}
                  onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                >
                  {paymentMethods.map((method) => (
                    <div key={method.id} style={{ marginBottom: "12px" }}>
                      <Radio value={method.id}>
                        <strong>{method.name}</strong>
                        <p
                          style={{
                            fontSize: "12px",
                            color: "#999",
                            marginLeft: "24px",
                          }}
                        >
                          {method.description}
                        </p>
                      </Radio>
                    </div>
                  ))}
                </Radio.Group>
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  size="large"
                  loading={loading}
                >
                  Proceed to Payment
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24} sm={24} md={8}>
          <Card title="Order Summary">
            <div className="order-items">
              {(buyNow?.items || cart.items || []).map((item, idx) => {
                const name =
                  item.product?.name ||
                  item.productName ||
                  item.productId.name ||
                  item.productId;
                const qty = item.quantity;
                const price = item.price || item.productId?.price || 0;
                const key = item.productId?._id || item.productId || idx;
                return (
                  <div key={key} className="order-item">
                    <div className="item-info">
                      <span className="item-name">{name}</span>
                      <span className="item-qty">x{qty}</span>
                    </div>
                    <span className="item-price">
                      ${(price * qty).toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>

            <Divider />

            <div className="summary">
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>
                  $
                  {(buyNow?.items
                    ? buyNow.items.reduce(
                        (s, it) => s + (it.price || 0) * (it.quantity || 0),
                        0,
                      )
                    : cart.totalPrice
                  ).toFixed(2)}
                </span>
              </div>
              <div className="summary-row">
                <span>Shipping:</span>
                <span>Free</span>
              </div>
              <Divider style={{ margin: "12px 0" }} />
              <div className="summary-row total">
                <span>Total:</span>
                <span>
                  $
                  {(buyNow?.items
                    ? buyNow.items.reduce(
                        (s, it) => s + (it.price || 0) * (it.quantity || 0),
                        0,
                      )
                    : cart.totalPrice
                  ).toFixed(2)}
                </span>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CheckoutPage;
