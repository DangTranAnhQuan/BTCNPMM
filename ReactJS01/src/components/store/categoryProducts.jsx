import { Empty, Row, Space, Spin, Typography } from "antd";
import { useEffect, useRef, useState } from "react";
import { getProductsByCategoryApi } from "../../util/api";
import ProductCard from "./productCard";

const { Title } = Typography;

const CategoryProducts = ({ category = "Tất cả", title }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const observerTarget = useRef(null);

  // Fetch products
  const fetchProducts = async (page = 1) => {
    try {
      setLoading(true);
      const response = await getProductsByCategoryApi(category, page, 10);

      if (response.data.success) {
        const { products: newProducts, pagination } = response.data.data;

        if (page === 1) {
          setProducts(newProducts);
        } else {
          setProducts((prev) => [...prev, ...newProducts]);
        }

        setCurrentPage(page);
        setHasMore(page < pagination.totalPages);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    setProducts([]);
    setCurrentPage(1);
    setHasMore(true);
    fetchProducts(1);
  }, [category]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const firstEntry = entries[0];
        if (firstEntry.isIntersecting && hasMore && !loading) {
          fetchProducts(currentPage + 1);
        }
      },
      { threshold: 0.1 },
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [hasMore, loading, currentPage]);

  return (
    <div style={{ padding: "24px" }}>
      {title && <Title level={2}>{title}</Title>}

      {products.length === 0 && !loading ? (
        <Empty description="Không có sản phẩm nào" />
      ) : (
        <>
          <Row gutter={[16, 16]}>
            {products.map((product) => (
              <div
                key={product._id}
                style={{ width: "100%", maxWidth: "calc(25% - 12px)" }}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </Row>

          {hasMore && (
            <div
              ref={observerTarget}
              style={{
                display: "flex",
                justifyContent: "center",
                padding: "24px",
              }}
            >
              <Spin />
            </div>
          )}

          {!hasMore && products.length > 0 && (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                padding: "24px",
              }}
            >
              <Space>
                <span>Đã tải hết tất cả sản phẩm</span>
              </Space>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CategoryProducts;
