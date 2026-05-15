import { useContext } from "react";
import {
  ArrowRightOutlined,
  FireOutlined,
  GiftOutlined,
  StarOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Col,
  Progress,
  Row,
  Space,
  Statistic,
  Tag,
  Typography,
} from "antd";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../components/context/auth.context";
import { categories, formatPrice, products } from "../data/storefront";
import ProductCard from "../components/store/productCard";

const { Title, Paragraph, Text } = Typography;

const HomePage = () => {
  const navigate = useNavigate();
  const { auth } = useContext(AuthContext);

  const newestProducts = products.filter(
    (product) => product.collection === "newest",
  );
  const bestSellingProducts = [...products]
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 4);
  const featuredProducts = products.filter(
    (product) => product.collection === "featured",
  );

  return (
    <div className="storefront-page">
      <section className="hero-shell">
        <div className="hero-copy">
          <Tag color="volcano">Member exclusive</Tag>
          <Title level={1} style={{ marginTop: 12, marginBottom: 12 }}>
            Cửa hàng laptop cho học tập, làm việc và sáng tạo.
          </Title>
          <Paragraph className="hero-text">
            {auth.isAuthenticated
              ? `Xin chào ${auth.user?.name || auth.user?.email || "thành viên"}. Bạn đang xem bộ sưu tập mới nhất, khuyến mãi tốt nhất và sản phẩm bán chạy nhất.`
              : "Đăng nhập để xem ưu đãi riêng cho thành viên, sản phẩm nổi bật, hàng mới và bộ sưu tập bán chạy."}
          </Paragraph>
          <Space wrap>
            <Button
              type="primary"
              size="large"
              onClick={() => navigate("/products")}
            >
              Xem sản phẩm <ArrowRightOutlined />
            </Button>
            <Button
              size="large"
              onClick={() =>
                navigate(`/product/${newestProducts[0]?.id ?? products[0]?.id}`)
              }
            >
              Xem hàng mới
            </Button>
          </Space>
          <div className="hero-stats">
            <Statistic title="Sản phẩm" value={products.length} />
            <Statistic title="Danh mục" value={categories.length - 1} />
            <Statistic
              title="Đã bán"
              value={products.reduce((sum, item) => sum + item.sold, 0)}
            />
          </div>
        </div>

        <Card className="hero-panel" bordered={false}>
          <Space direction="vertical" size={18} style={{ width: "100%" }}>
            <div>
              <Text type="secondary">Khuyến mãi hôm nay</Text>
              <Title level={3} style={{ marginTop: 4, marginBottom: 8 }}>
                Giảm đến 3.000.000đ cho laptop chọn lọc
              </Title>
              <Text>
                Ưu đãi áp dụng cho sản phẩm nổi bật, kèm quà tặng và hỗ trợ trả
                góp.
              </Text>
            </div>
            <Progress percent={78} strokeColor="#ff7a45" />
            <Space wrap>
              <Tag color="green">Freeship nội thành</Tag>
              <Tag color="blue">Trả góp 0%</Tag>
              <Tag color="gold">Bảo hành 24 tháng</Tag>
            </Space>
          </Space>
        </Card>
      </section>

      <section className="home-section">
        <div className="section-head">
          <div>
            <Text className="section-kicker">
              <GiftOutlined /> Khuyến mãi
            </Text>
            <Title level={2}>Thông tin nổi bật</Title>
          </div>
          <Link to="/products">Xem tất cả</Link>
        </div>
        <Row gutter={[16, 16]}>
          {[
            {
              title: "Flash sale",
              desc: "Giá tốt trong hôm nay",
              icon: <FireOutlined />,
              color: "#ff4d4f",
            },
            {
              title: "Mới nhất",
              desc: "Hàng mới về liên tục",
              icon: <StarOutlined />,
              color: "#1677ff",
            },
            {
              title: "Bán chạy",
              desc: "Sản phẩm được chọn nhiều",
              icon: <GiftOutlined />,
              color: "#52c41a",
            },
          ].map((item) => (
            <Col xs={24} md={8} key={item.title}>
              <Card className="info-card" bordered={false}>
                <div className="info-icon" style={{ background: item.color }}>
                  {item.icon}
                </div>
                <Title level={4}>{item.title}</Title>
                <Paragraph>{item.desc}</Paragraph>
              </Card>
            </Col>
          ))}
        </Row>
      </section>

      <section className="home-section">
        <div className="section-head">
          <div>
            <Text className="section-kicker">Mới nhất</Text>
            <Title level={2}>Hàng mới về</Title>
          </div>
        </div>
        <Row gutter={[16, 16]}>
          {newestProducts.map((product) => (
            <Col xs={24} sm={12} lg={8} key={product.id}>
              <ProductCard product={product} />
            </Col>
          ))}
        </Row>
      </section>

      <section className="home-section">
        <div className="section-head">
          <div>
            <Text className="section-kicker">Bán chạy nhất</Text>
            <Title level={2}>Sản phẩm được chọn nhiều</Title>
          </div>
        </div>
        <Row gutter={[16, 16]}>
          {bestSellingProducts.map((product) => (
            <Col xs={24} sm={12} lg={6} key={product.id}>
              <ProductCard product={product} compact />
            </Col>
          ))}
        </Row>
      </section>

      <section className="home-section">
        <div className="section-head">
          <div>
            <Text className="section-kicker">Khuyến mãi</Text>
            <Title level={2}>Bộ sưu tập nổi bật</Title>
          </div>
        </div>
        <Row gutter={[16, 16]}>
          {featuredProducts.map((product) => (
            <Col xs={24} md={12} key={product.id}>
              <Card
                className="feature-card"
                bordered={false}
                onClick={() => navigate(`/product/${product.id}`)}
              >
                <div
                  className="feature-image"
                  style={{ backgroundImage: `url(${product.images[0]})` }}
                />
                <div className="feature-content">
                  <Tag color="orange">{product.badge}</Tag>
                  <Title level={4}>{product.name}</Title>
                  <Paragraph>{product.shortDescription}</Paragraph>
                  <Text strong>{formatPrice(product.price)}</Text>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </section>
    </div>
  );
};

export default HomePage;
