import {
  ArrowLeftOutlined,
  MinusOutlined,
  PlusOutlined,
  ShoppingCartOutlined,
  StarFilled,
} from "@ant-design/icons";
import {
  Alert,
  Badge,
  Button,
  Card,
  Carousel,
  Col,
  Divider,
  Row,
  Space,
  Statistic,
  Tag,
  Typography,
  notification,
} from "antd";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ProductCard from "../components/store/productCard";
import {
  formatPrice,
  getProductById,
  getSimilarProducts,
} from "../data/storefront";

const { Title, Paragraph, Text } = Typography;

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = useMemo(() => getProductById(id), [id]);
  const similarProducts = useMemo(() => getSimilarProducts(product), [product]);
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <Card bordered={false} className="storefront-page">
        <Alert
          type="warning"
          message="Không tìm thấy sản phẩm"
          description="Sản phẩm bạn đang xem không còn tồn tại hoặc đã bị thay đổi đường dẫn."
          action={
            <Button onClick={() => navigate("/products")}>
              Quay lại danh sách
            </Button>
          }
        />
      </Card>
    );
  }

  const handleDecrease = () =>
    setQuantity((current) => Math.max(1, current - 1));
  const handleIncrease = () =>
    setQuantity((current) => Math.min(product.stock, current + 1));

  const handleAddToCart = () => {
    notification.success({
      message: "Đã thêm vào giỏ",
      description: `${product.name} x${quantity} đã được ghi nhận trong bản demo.`,
    });
  };

  const stockState =
    product.stock > 10
      ? "Còn hàng nhiều"
      : product.stock > 0
        ? "Sắp hết hàng"
        : "Hết hàng";

  return (
    <div className="storefront-page product-detail">
      <Button
        type="text"
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate(-1)}
        style={{ marginBottom: 16 }}
      >
        Quay lại
      </Button>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={12}>
          <Card bordered={false} className="detail-media">
            <Carousel dots>
              {product.images.map((image, index) => (
                <div key={`${product.id}-${index}`} className="detail-slide">
                  <img src={image} alt={product.name} />
                </div>
              ))}
            </Carousel>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <div>
              <Space wrap>
                <Tag color="volcano">{product.badge}</Tag>
                <Tag color="blue">{product.category}</Tag>
                <Tag color="green">{product.brand}</Tag>
              </Space>
              <Title level={2} style={{ marginTop: 12, marginBottom: 8 }}>
                {product.name}
              </Title>
              <Space align="center">
                <StarFilled style={{ color: "#faad14" }} />
                <Text strong>{product.rating.toFixed(1)}</Text>
                <Text type="secondary">| {product.sold} đã bán</Text>
              </Space>
            </div>

            <Paragraph>{product.description}</Paragraph>

            <Card bordered={false} className="price-card">
              <Space direction="vertical" size={8}>
                <Title level={2} style={{ margin: 0 }}>
                  {formatPrice(product.price)}
                </Title>
                <Text delete type="secondary">
                  {formatPrice(product.compareAtPrice)}
                </Text>
                <Text type="secondary">Bảo hành: {product.warranty}</Text>
              </Space>
            </Card>

            <Row gutter={16}>
              <Col xs={8}>
                <Statistic title="Tồn kho" value={product.stock} />
              </Col>
              <Col xs={8}>
                <Statistic title="Đã bán" value={product.sold} />
              </Col>
              <Col xs={8}>
                <Statistic title="Danh mục" value={product.category} />
              </Col>
            </Row>

            <Alert
              type={product.stock > 0 ? "success" : "error"}
              message={stockState}
              description={`Hiện còn ${product.stock} sản phẩm.`}
            />

            <Space direction="vertical" size={12} style={{ width: "100%" }}>
              <Text strong>Số lượng</Text>
              <Space>
                <Button
                  icon={<MinusOutlined />}
                  onClick={handleDecrease}
                  disabled={quantity === 1}
                />
                <Badge count={quantity} showZero />
                <Button
                  icon={<PlusOutlined />}
                  onClick={handleIncrease}
                  disabled={quantity >= product.stock}
                />
              </Space>
              <Space wrap>
                {product.tags.map((tag) => (
                  <Tag key={tag}>{tag}</Tag>
                ))}
              </Space>
              <Space wrap>
                <Button
                  type="primary"
                  icon={<ShoppingCartOutlined />}
                  onClick={handleAddToCart}
                  disabled={!product.stock}
                >
                  Thêm vào giỏ
                </Button>
                <Button onClick={() => navigate("/products")}>
                  Xem sản phẩm khác
                </Button>
              </Space>
            </Space>
          </Space>
        </Col>
      </Row>

      <Divider />

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card bordered={false} title="Thông tin chi tiết">
            <Paragraph>
              Sản phẩm thuộc danh mục {product.category}. Đây là lựa chọn phù
              hợp cho người dùng muốn cân bằng giữa giá bán, hiệu năng và trải
              nghiệm sử dụng.
            </Paragraph>
            <Paragraph>
              Bạn có thể dùng trang này như mẫu cho sản phẩm, bài viết hoặc tin
              tức có nhiều hình ảnh, số lượng bán được, tồn kho và danh mục
              tương ứng.
            </Paragraph>
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card bordered={false} title="Sản phẩm tương tự">
            <Space direction="vertical" style={{ width: "100%" }} size={16}>
              {similarProducts.length ? (
                similarProducts.map((item) => (
                  <ProductCard key={item.id} product={item} compact />
                ))
              ) : (
                <Text type="secondary">Không có sản phẩm tương tự.</Text>
              )}
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ProductDetailPage;
