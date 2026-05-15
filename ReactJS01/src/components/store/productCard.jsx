import { FireOutlined, ShoppingOutlined } from "@ant-design/icons";
import { Card, Progress, Rate, Space, Tag, Typography } from "antd";
import { Link } from "react-router-dom";
import { formatPrice } from "../../data/storefront";

const { Text, Title } = Typography;

const ProductCard = ({ product, compact = false }) => {
  const soldPercent = Math.min(
    100,
    Math.round((product.sold / (product.sold + product.stock)) * 100),
  );

  return (
    <Card
      className={`product-card ${compact ? "compact" : ""}`}
      bordered={false}
      cover={
        <Link to={`/product/${product.id}`}>
          <div
            className="product-image"
            style={{ backgroundImage: `url(${product.images[0]})` }}
          />
        </Link>
      }
    >
      <Space
        direction="vertical"
        size={compact ? 8 : 12}
        style={{ width: "100%" }}
      >
        <div className="product-topline">
          <Tag color="volcano">{product.badge}</Tag>
          <Text type="secondary">{product.category}</Text>
        </div>
        <Link to={`/product/${product.id}`} className="product-title-link">
          <Title level={compact ? 5 : 4} style={{ marginBottom: 0 }}>
            {product.name}
          </Title>
        </Link>
        <Text type="secondary">{product.shortDescription}</Text>
        <Space align="center">
          <Rate allowHalf disabled defaultValue={product.rating} />
          <Text type="secondary">{product.rating.toFixed(1)}</Text>
        </Space>
        <div className="price-row">
          <Text strong className="current-price">
            {formatPrice(product.price)}
          </Text>
          <Text delete type="secondary">
            {formatPrice(product.compareAtPrice)}
          </Text>
        </div>
        <Progress percent={soldPercent} showInfo={false} />
        <div className="stock-row">
          <Text type="secondary">
            <ShoppingOutlined /> Còn {product.stock}
          </Text>
          <Text type="secondary">
            <FireOutlined /> Đã bán {product.sold}
          </Text>
        </div>
      </Space>
    </Card>
  );
};

export default ProductCard;
