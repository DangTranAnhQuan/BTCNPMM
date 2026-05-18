import { useContext, useEffect, useState } from "react";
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
  Spin
} from "antd";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../components/context/auth.context";
import { formatPrice } from "../data/storefront"; 
import ProductCard from "../components/store/productCard";
import TopProducts from "../components/store/topProducts";

import { getAllProductsApi, getCategoriesApi } from "../util/api";

const { Title, Paragraph, Text } = Typography;

const HomePage = () => {
  const navigate = useNavigate();
  const { auth } = useContext(AuthContext);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- FETCH DATA KHI LOAD TRANG CHỦ ---
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        const [resProd, resCat] = await Promise.all([
          getAllProductsApi(),
          getCategoriesApi()
        ]);

        let actualProducts = [];
        if (Array.isArray(resProd.data)) actualProducts = resProd.data;
        else if (resProd.data?.data) actualProducts = resProd.data.data;
        else if (resProd.data?.products) actualProducts = resProd.data.products;
        setProducts(actualProducts);

        let actualCategories = [];
        if (Array.isArray(resCat.data)) actualCategories = resCat.data;
        else if (resCat.data?.data) actualCategories = resCat.data.data;
        setCategories(actualCategories);

      } catch (error) {
        console.error("Error fetching home data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  const newestProducts = products.filter(
    (product) => product.collection === "newest",
  );
  const bestSellingProducts = [...products]
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 4);
  const featuredProducts = products.filter(
    (product) => product.collection === "featured",
  );

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "100px" }}>
        <Spin size="large" />
      </div>
    );
  }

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
                // Sửa id thành _id cho khớp MongoDB
                navigate(`/product/${newestProducts[0]?._id || products[0]?._id}`)
              }
            >
              Xem hàng mới
            </Button>
          </Space>
          <div className="hero-stats">
            <Statistic title="Sản phẩm" value={products.length} />
            <Statistic title="Danh mục" value={categories.length} />
            <Statistic
              title="Đã bán"
              value={products.reduce((sum, item) => sum + (item.sold || 0), 0)}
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
        <TopProducts type="sellers" title="Sản phẩm bán chạy nhất" />
      </section>

      <section className="home-section">
        <TopProducts type="viewed" title="Sản phẩm xem nhiều nhất" />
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
            <Col xs={24} sm={12} lg={8} key={product._id || product.id}>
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
            <Col xs={24} sm={12} lg={6} key={product._id || product.id}>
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
            <Col xs={24} md={12} key={product._id || product.id}>
              <Card
                className="feature-card"
                bordered={false}
                onClick={() => navigate(`/product/${product._id || product.id}`)}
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