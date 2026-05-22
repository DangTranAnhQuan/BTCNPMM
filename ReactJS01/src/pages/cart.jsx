import React, { useContext } from "react";
// import { useCart } from "../context/cart.context";
import { useCart } from "../components/context/cart.context";
import { AuthContext } from "../components/context/auth.context";
import { useNavigate } from "react-router-dom";
import {
  Button,
  InputNumber,
  Table,
  Empty,
  Spin,
  message,
  Card,
  Row,
  Col,
} from "antd";
import { DeleteOutlined, ShoppingCartOutlined } from "@ant-design/icons";
import "./cartPage.css";

const CartPage = () => {
  const { cart, loading, error, updateCartItem, removeFromCart, clearCart } =
    useCart();
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleQuantityChange = async (productId, quantity) => {
    if (quantity <= 0) return;
    const result = await updateCartItem(productId, quantity);
    if (!result.success) {
      message.error(result.message);
    }
  };

  const handleRemoveItem = async (productId) => {
    const result = await removeFromCart(productId);
    if (result.success) {
      message.success("Removed from cart");
    } else {
      message.error(result.message);
    }
  };

  const handleClearCart = async () => {
    const result = await clearCart();
    if (result.success) {
      message.success("Cart cleared");
    } else {
      message.error(result.message);
    }
  };

  if (loading) {
    return (
      <div className="cart-loading">
        <Spin size="large" tip="Loading cart..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="cart-error">
        <p>Error: {error}</p>
        <Button type="primary" onClick={() => navigate("/")}>
          Go back to home
        </Button>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="cart-empty">
        <Empty
          description="Your cart is empty"
          style={{
            marginTop: "50px",
          }}
        >
          <Button type="primary" onClick={() => navigate("/products")}>
            Continue Shopping
          </Button>
        </Empty>
      </div>
    );
  }

  const columns = [
    {
      title: "Product",
      dataIndex: "productId",
      key: "product",
      render: (product) => (
        <div className="product-cell">
          {product?.images && product.images[0] && (
            <img src={product.images[0]} alt={product.name} />
          )}
          <span>{product?.name}</span>
        </div>
      ),
    },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
      render: (price) => <span>${price?.toFixed(2) || 0}</span>,
    },
    {
      title: "Quantity",
      dataIndex: "_id",
      key: "quantity",
      render: (_, record) => (
        <InputNumber
          min={1}
          value={record.quantity}
          onChange={(value) =>
            handleQuantityChange(record.productId._id, value)
          }
        />
      ),
    },
    {
      title: "Subtotal",
      dataIndex: "_id",
      key: "subtotal",
      render: (_, record) => (
        <span>${(record.price * record.quantity)?.toFixed(2) || 0}</span>
      ),
    },
    {
      title: "Action",
      dataIndex: "_id",
      key: "action",
      render: (_, record) => (
        <Button
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleRemoveItem(record.productId._id)}
        >
          Remove
        </Button>
      ),
    },
  ];

  return (
    <div className="cart-page">
      <Card
        title={
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <ShoppingCartOutlined style={{ fontSize: "24px" }} />
            <span>My Cart</span>
          </div>
        }
      >
        <Table
          dataSource={cart.items}
          columns={columns}
          pagination={false}
          rowKey={(record) => record.productId._id}
        />

        <Row gutter={[16, 16]} style={{ marginTop: "30px" }}>
          <Col span={24}>
            <div className="cart-summary">
              <div className="summary-item">
                <span>Total Items:</span>
                <strong>{cart.items.length}</strong>
              </div>
              <div className="summary-item">
                <span>Total Price:</span>
                <strong>${cart.totalPrice?.toFixed(2) || 0}</strong>
              </div>
            </div>
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginTop: "20px" }}>
          <Col span={12}>
            <Button
              block
              onClick={() => navigate("/products")}
              style={{ height: "45px" }}
            >
              Continue Shopping
            </Button>
          </Col>
          <Col span={12}>
            <Button
              block
              danger
              onClick={handleClearCart}
              style={{ height: "45px" }}
            >
              Clear Cart
            </Button>
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginTop: "20px" }}>
          <Col span={24}>
            <Button
              type="primary"
              block
              size="large"
              onClick={() => {
                if (!auth?.isAuthenticated) {
                  message.warning("Vui lòng đăng nhập để thanh toán");
                  navigate("/login");
                  return;
                }

                navigate("/checkout");
              }}
              style={{ height: "50px", fontSize: "16px" }}
            >
              Proceed to Checkout
            </Button>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default CartPage;
