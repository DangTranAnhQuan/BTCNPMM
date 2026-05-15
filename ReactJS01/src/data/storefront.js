const products = [
  {
    id: "laptop-skybook-14",
    name: "SkyBook 14 Pro",
    category: "Laptop",
    collection: "featured",
    price: 21990000,
    compareAtPrice: 24990000,
    rating: 4.8,
    sold: 1280,
    stock: 24,
    warranty: "24 tháng",
    brand: "SkyTech",
    badge: "Best seller",
    shortDescription: "Mỏng nhẹ, pin lâu, tối ưu cho học tập và làm việc.",
    description:
      "SkyBook 14 Pro là mẫu laptop cân bằng giữa hiệu năng, độ bền và tính di động. Phù hợp cho sinh viên, nhân viên văn phòng và người làm nội dung cơ bản.",
    images: [
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80",
    ],
    tags: ["Mỏng nhẹ", "Pin 12 giờ", "WiFi 6"],
  },
  {
    id: "laptop-flare-15",
    name: "Flare 15 Creator",
    category: "Laptop",
    collection: "newest",
    price: 28990000,
    compareAtPrice: 31990000,
    rating: 4.7,
    sold: 560,
    stock: 11,
    warranty: "24 tháng",
    brand: "Flare",
    badge: "New",
    shortDescription: "Màn hình lớn, tối ưu cho thiết kế và chỉnh sửa video.",
    description:
      "Flare 15 Creator phù hợp với designer và creator cần màn hình rộng, màu sắc tốt và cấu hình đủ mạnh cho công việc sáng tạo.",
    images: [
      "https://images.unsplash.com/photo-1484788984921-03950022c9ef?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=1200&q=80",
    ],
    tags: ["Màn 2.8K", "RTX Graphics", "Adobe Ready"],
  },
  {
    id: "laptop-breeze-13",
    name: "Breeze 13 Air",
    category: "Laptop",
    collection: "sale",
    price: 16990000,
    compareAtPrice: 19990000,
    rating: 4.6,
    sold: 1490,
    stock: 8,
    warranty: "18 tháng",
    brand: "Breeze",
    badge: "Hot deal",
    shortDescription: "Gọn nhẹ cho sinh viên, học online và văn phòng cơ bản.",
    description:
      "Breeze 13 Air tập trung vào trải nghiệm mượt mà hàng ngày, thiết kế gọn nhẹ và mức giá dễ tiếp cận cho người dùng phổ thông.",
    images: [
      "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
    ],
    tags: ["Giá tốt", "Học tập", "Office"],
  },
  {
    id: "laptop-neo-16",
    name: "Neo 16 Max",
    category: "Laptop",
    collection: "best",
    price: 35990000,
    compareAtPrice: 39990000,
    rating: 4.9,
    sold: 910,
    stock: 5,
    warranty: "24 tháng",
    brand: "Neo",
    badge: "Premium",
    shortDescription: "Hiệu năng cao, màn hình đẹp, dành cho game và sáng tạo.",
    description:
      "Neo 16 Max dành cho người dùng cần sức mạnh xử lý cao, phù hợp chơi game, dựng nội dung và làm việc đa nhiệm nặng.",
    images: [
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80",
    ],
    tags: ["Gaming", "Creator", "Metal body"],
  },
  {
    id: "laptop-zen-14",
    name: "Zen 14 Ultra",
    category: "Laptop",
    collection: "featured",
    price: 23990000,
    compareAtPrice: 26990000,
    rating: 4.7,
    sold: 760,
    stock: 17,
    warranty: "24 tháng",
    brand: "Zen",
    badge: "Editor's choice",
    shortDescription: "Cân bằng giữa thiết kế và hiệu năng cho doanh nhân.",
    description:
      "Zen 14 Ultra là mẫu laptop thanh lịch, phù hợp làm việc văn phòng, họp trực tuyến và di chuyển thường xuyên.",
    images: [
      "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=80",
    ],
    tags: ["Doanh nhân", "Nhẹ", "Bền"],
  },
];

const categories = ["Tất cả", "Laptop"];

const formatPrice = (price) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(price);

const getProductById = (id) => products.find((product) => product.id === id);

const getSimilarProducts = (currentProduct) =>
  products
    .filter(
      (product) =>
        product.id !== currentProduct?.id &&
        product.category === currentProduct?.category,
    )
    .slice(0, 4);

export {
  products,
  categories,
  formatPrice,
  getProductById,
  getSimilarProducts,
};
