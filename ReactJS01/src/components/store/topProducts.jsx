import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  FireOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { Button, Empty, Row, Space, Tag, Typography } from "antd";
import { useEffect, useState } from "react";
import { getTopSellersApi, getMostViewedApi } from "../../util/api";
import ProductCard from "./productCard";

const { Title } = Typography;

const TopProducts = ({ type = "sellers", title }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const itemsPerPage = 5;

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response =
        type === "sellers" || type === "best-sellers"
          ? await getTopSellersApi(10)
          : await getMostViewedApi(10);

      console.log(">>> Check response data:", response.data); 
      let actualData = [];
      if (Array.isArray(response.data)) {
        actualData = response.data; 
      } else if (response.data?.data) {
        actualData = response.data.data; 
      } else if (response.data?.products) {
        actualData = response.data.products; 
      }

      setProducts(actualData);
      setCurrentIndex(0);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [type]);

  const handleNext = () => {
    if (currentIndex + itemsPerPage < products.length) {
      setCurrentIndex(currentIndex + itemsPerPage);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(Math.max(0, currentIndex - itemsPerPage));
    }
  };

  const visibleProducts = products.slice(
    currentIndex,
    currentIndex + itemsPerPage,
  );

  const badgeColor =
    type === "sellers" || type === "best-sellers" ? "red" : "blue";
  const badgeIcon =
    type === "sellers" || type === "best-sellers" ? (
      <FireOutlined />
    ) : (
      <EyeOutlined />
    );
  const badgeText =
    type === "sellers" || type === "best-sellers"
      ? "Bán chạy nhất"
      : "Xem nhiều nhất";

  return (
    <div style={{ padding: "24px" }}>
      <Space direction="vertical" size={16} style={{ width: "100%" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Tag color={badgeColor} icon={badgeIcon}>
              {badgeText}
            </Tag>
            {title && (
              <Title level={3} style={{ margin: 0 }}>
                {title}
              </Title>
            )}
          </div>

          <Space>
            <Button
              type="primary"
              shape="circle"
              icon={<ArrowLeftOutlined />}
              onClick={handlePrev}
              disabled={currentIndex === 0}
            />
            <Button
              type="primary"
              shape="circle"
              icon={<ArrowRightOutlined />}
              onClick={handleNext}
              disabled={currentIndex + itemsPerPage >= products.length}
            />
          </Space>
        </div>

        {products.length === 0 && !loading ? (
          <Empty description="Không có sản phẩm nào" />
        ) : (
          <div
            style={{
              display: "flex",
              gap: "16px",
              overflow: "hidden",
              transition: "all 0.3s ease",
            }}
          >
            {visibleProducts.map((product, index) => (
              <div
                key={product._id || index}
                style={{
                  flex: `0 0 calc(20% - 13px)`,
                  minWidth: "200px",
                  transition: "transform 0.3s ease",
                }}
              >
                <ProductCard product={product} compact={true} />
              </div>
            ))}
          </div>
        )}

        <div
          style={{
            textAlign: "center",
            fontSize: "12px",
            color: "#999",
          }}
        >
          {currentIndex / itemsPerPage + 1} /{" "}
          {Math.ceil(products.length / itemsPerPage)}
        </div>
      </Space>
    </div>
  );
};

export default TopProducts;
