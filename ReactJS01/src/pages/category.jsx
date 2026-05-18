import { Button, Col, Row, Select, Space, Typography } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import CategoryProducts from "../components/store/categoryProducts";
import { getCategoriesApi } from "../util/api";

const { Title } = Typography;

const CategoryPage = () => {
  const { category } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(
    category || "Tất cả",
  );
  const [loading, setLoading] = useState(false);

  // Fetch categories
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await getCategoriesApi();
      if (response.data.success) {
        setCategories(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    setSelectedCategory(category || "Tất cả");
  }, [category]);

  const handleCategoryChange = (value) => {
    setSelectedCategory(value);
    navigate(`/category/${value}`);
  };

  const categoryOptions = categories.map((cat) => ({
    label: cat,
    value: cat,
  }));

  return (
    <div className="storefront-page">
      <section style={{ padding: "24px", backgroundColor: "#f5f5f5" }}>
        <Row gutter={[24, 24]} align="middle">
          <Col xs={24} sm={24} md={12}>
            <Title level={2}>Sản phẩm theo danh mục</Title>
          </Col>
          <Col xs={24} sm={24} md={12} style={{ textAlign: "right" }}>
            <Space>
              <span>Chọn danh mục:</span>
              <Select
                value={selectedCategory}
                onChange={handleCategoryChange}
                options={categoryOptions}
                style={{ minWidth: "200px" }}
                loading={loading}
              />
            </Space>
          </Col>
        </Row>
      </section>

      <CategoryProducts
        category={selectedCategory}
        title={`Danh mục: ${selectedCategory}`}
      />
    </div>
  );
};

export default CategoryPage;
