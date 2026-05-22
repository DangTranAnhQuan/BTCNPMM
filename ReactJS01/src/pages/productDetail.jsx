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
  Spin,
  Tag,
  Typography,
  notification,
} from "antd";
import { useEffect, useMemo, useState, useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useCart } from "../components/context/cart.context";
import { AuthContext } from "../components/context/auth.context";
import ProductCard from "../components/store/productCard";
import { getAllProductsApi } from "../util/api";
import {
  formatPrice,
  getProductById,
  getSimilarProducts,
} from "../data/storefront";

const { Title, Paragraph, Text } = Typography;

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const { auth } = useContext(AuthContext);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);

        const response = await getAllProductsApi();
        const productsFromApi = Array.isArray(response?.data)
          ? response.data
          : response?.data?.data || response?.data?.products || [];

        const matchedProduct = productsFromApi.find(
          (item) => (item._id || item.id) === id,
        );

        if (matchedProduct) {
          setProduct(matchedProduct);
          return;
        }

        const fallbackProduct = getProductById(id);
        setProduct(fallbackProduct || null);
      } catch (error) {
        console.error("Failed to load product detail:", error);
        setProduct(getProductById(id) || null);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const similarProducts = useMemo(() => getSimilarProducts(product), [product]);

  if (loading) {
    return (
      <Card bordered={false} className="storefront-page">
        <Spin size="large" />
      </Card>
    );
  }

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

  const productId = product._id || product.id;

  const handleAddToCart = async () => {
    const result = await addToCart(
      {
        _id: product._id || product.id,
        name: product.name,
        price: product.price,
        images: product.images,
      },
      quantity,
    );

    if (result.success) {
      notification.success({
        message: "Đã thêm vào giỏ",
        description: `${product.name} x${quantity} đã được thêm vào giỏ hàng.`,
      });
      return;
    }

    notification.error({
      message: "Không thể thêm vào giỏ",
      description: result.message,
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
                <div key={`${productId}-${index}`} className="detail-slide">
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
                <Button
                  type="primary"
                  onClick={() => {
                    const buyNow = {
                      items: [
                        {
                          productId: product._id || product.id,
                          quantity,
                          price: product.price,
                          product: {
                            name: product.name,
                            images: product.images,
                          },
                        },
                      ],
                    };

                    if (!auth?.isAuthenticated) {
                      navigate("/login", {
                        state: { redirectTo: "/checkout", buyNow },
                      });
                      return;
                    }

                    navigate("/checkout", { state: { buyNow } });
                  }}
                  disabled={!product.stock}
                >
                  Mua ngay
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
