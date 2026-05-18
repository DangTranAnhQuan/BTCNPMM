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
  Spin
} from "antd";
import { useEffect, useMemo, useState } from "react";
import ProductCard from "../components/store/productCard";

// Tạm thời comment hoặc xóa dòng gọi mock data cũ
// import { categories, products } from "../data/storefront";

// Thêm import các hàm gọi API (bạn cần đảm bảo đã khai báo getAllProductsApi trong util/api nhé)
import { getCategoriesApi, getAllProductsApi } from "../util/api"; 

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
  // --- THÊM STATE ĐỂ LƯU DỮ LIỆU TỪ BACKEND ---
  const [products, setProducts] = useState([]);
  const [categoriesList, setCategoriesList] = useState(["Tất cả"]);
  const [loading, setLoading] = useState(false);

  // States cho các bộ lọc (giữ nguyên)
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("Tất cả");
  const [priceRange, setPriceRange] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [onlyInStock, setOnlyInStock] = useState(false);

  // --- FETCH DATA TỪ BACKEND KHI VÀO TRANG ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // 1. Fetch Danh mục
        const resCat = await getCategoriesApi();
        if (resCat.data?.success) {
          setCategoriesList(["Tất cả", ...resCat.data.data]);
        }

        // 2. Fetch Tất cả sản phẩm
        const resProd = await getAllProductsApi(); 
        
        // Bóc tách dữ liệu linh hoạt (đề phòng backend bọc qua nhiều lớp)
        let actualProducts = [];
        if (Array.isArray(resProd.data)) {
          actualProducts = resProd.data;
        } else if (resProd.data?.data) {
          actualProducts = resProd.data.data;
        } else if (resProd.data?.products) {
          actualProducts = resProd.data.products;
        }
        
        setProducts(actualProducts);

      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredProducts = useMemo(() => {
    let result = [...products]; // Lấy từ state products mới fetch về
    const orderMap = new Map(
      // Sửa product.id thành product._id (MongoDB)
      products.map((product, index) => [product._id || product.id, index]),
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
        // Sửa _id
        result.sort((a, b) => orderMap.get(b._id || b.id) - orderMap.get(a._id || a.id));
        break;
      default:
        break;
    }

    return result;
  }, [keyword, category, priceRange, onlyInStock, sortBy, products]); 
  // Thêm products vào dependency list của useMemo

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
            options={categoriesList.map((item) => ({ value: item, label: item }))} // Dùng categoriesList từ state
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

      {/* Hiển thị xoay vòng Loading khi đang fetch */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "50px" }}>
          <Spin size="large" />
        </div>
      ) : filteredProducts.length ? (
        <Row gutter={[16, 16]}>
          {filteredProducts.map((product) => (
            <Col xs={24} sm={12} lg={8} key={product._id || product.id}>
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