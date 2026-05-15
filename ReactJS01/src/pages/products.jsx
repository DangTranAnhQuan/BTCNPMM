import {
  Card,
  Col,
  Empty,
  Input,
  Row,
  Select,
  Space,
  Switch,
  Tag,
  Typography,
} from "antd";
import { useMemo, useState } from "react";
import ProductCard from "../components/store/productCard";
import { categories, products } from "../data/storefront";

const { Title, Text } = Typography;

const priceRanges = [
  { label: "Tất cả", value: "all" },
  { label: "Dưới 20 triệu", value: "under20" },
  { label: "20 - 30 triệu", value: "20to30" },
  { label: "Trên 30 triệu", value: "over30" },
];

const sortOptions = [
  { label: "Mặc định", value: "default" },
  { label: "Bán chạy nhất", value: "sold-desc" },
  { label: "Giá tăng dần", value: "price-asc" },
  { label: "Giá giảm dần", value: "price-desc" },
  { label: "Mới nhất", value: "newest" },
];

const ProductsPage = () => {
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("Tất cả");
  const [priceRange, setPriceRange] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [onlyInStock, setOnlyInStock] = useState(false);

  const filteredProducts = useMemo(() => {
    let result = [...products];
    const orderMap = new Map(
      products.map((product, index) => [product.id, index]),
    );

    if (keyword.trim()) {
      const lowerKeyword = keyword.toLowerCase();
      result = result.filter((product) =>
        [product.name, product.brand, product.category, ...(product.tags || [])]
          .join(" ")
          .toLowerCase()
          .includes(lowerKeyword),
      );
    }

    if (category !== "Tất cả") {
      result = result.filter((product) => product.category === category);
    }

    if (onlyInStock) {
      result = result.filter((product) => product.stock > 0);
    }

    if (priceRange === "under20") {
      result = result.filter((product) => product.price < 20000000);
    }

    if (priceRange === "20to30") {
      result = result.filter(
        (product) => product.price >= 20000000 && product.price <= 30000000,
      );
    }

    if (priceRange === "over30") {
      result = result.filter((product) => product.price > 30000000);
    }

    switch (sortBy) {
      case "sold-desc":
        result.sort((a, b) => b.sold - a.sold);
        break;
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        result.sort((a, b) => orderMap.get(b.id) - orderMap.get(a.id));
        break;
      default:
        break;
    }

    return result;
  }, [keyword, category, priceRange, onlyInStock, sortBy]);

  return (
    <div className="storefront-page">
      <Card className="page-hero" bordered={false}>
        <Title level={2}>Tìm kiếm và lọc sản phẩm</Title>
        <Text>
          Lọc theo danh mục, giá, trạng thái tồn kho và sắp xếp theo mức độ phù
          hợp.
        </Text>
      </Card>

      <Card className="filter-panel" bordered={false}>
        <Space wrap size={16} className="filter-grid">
          <Input.Search
            allowClear
            placeholder="Tìm theo tên, hãng, tag..."
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            style={{ minWidth: 280 }}
          />
          <Select
            value={category}
            onChange={setCategory}
            options={categories.map((item) => ({ value: item, label: item }))}
          />
          <Select
            value={priceRange}
            onChange={setPriceRange}
            options={priceRanges}
          />
          <Select value={sortBy} onChange={setSortBy} options={sortOptions} />
          <Switch
            checked={onlyInStock}
            onChange={setOnlyInStock}
            checkedChildren="Còn hàng"
            unCheckedChildren="Tất cả"
          />
        </Space>
        <div className="filter-tags">
          <Tag color="blue">Kết quả: {filteredProducts.length}</Tag>
          <Tag color="green">Danh mục: {category}</Tag>
          <Tag color="gold">
            Sắp xếp:{" "}
            {sortOptions.find((option) => option.value === sortBy)?.label}
          </Tag>
        </div>
      </Card>

      {filteredProducts.length ? (
        <Row gutter={[16, 16]}>
          {filteredProducts.map((product) => (
            <Col xs={24} sm={12} lg={8} key={product.id}>
              <ProductCard product={product} />
            </Col>
          ))}
        </Row>
      ) : (
        <Empty description="Không tìm thấy sản phẩm phù hợp" />
      )}
    </div>
  );
};

export default ProductsPage;
