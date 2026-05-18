require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/product");

const connection = async () => {
  try {
    await mongoose.connect(
      process.env.MONGO_URL || "mongodb://localhost:27017/fullstack02",
    );
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
    throw error;
  }
};

const seedProducts = async () => {
  try {
    await connection();

    // Clear existing data
    await Product.deleteMany({});
    console.log("Cleared existing products");

    const productsData = [
      {
        name: "SkyBook 14 Pro",
        category: "Laptop",
        collection: "featured",
        price: 21990000,
        compareAtPrice: 24990000,
        rating: 4.8,
        sold: 1280,
        views: 5200,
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
        ],
        tags: ["Mỏng nhẹ", "Pin 12 giờ", "WiFi 6"],
      },
      {
        name: "Flare 15 Creator",
        category: "Laptop",
        collection: "newest",
        price: 28990000,
        compareAtPrice: 31990000,
        rating: 4.7,
        sold: 560,
        views: 3100,
        stock: 11,
        warranty: "24 tháng",
        brand: "Flare",
        badge: "New",
        shortDescription:
          "Màn hình lớn, tối ưu cho thiết kế và chỉnh sửa video.",
        description:
          "Flare 15 Creator phù hợp với designer và creator cần màn hình rộng, màu sắc tốt và cấu hình đủ mạnh cho công việc sáng tạo.",
        images: [
          "https://images.unsplash.com/photo-1484788984921-03950022c9ef?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=1200&q=80",
        ],
        tags: ["Màn 2.8K", "RTX Graphics", "Adobe Ready"],
      },
      {
        name: "Breeze 13 Air",
        category: "Laptop",
        collection: "sale",
        price: 16990000,
        compareAtPrice: 19990000,
        rating: 4.6,
        sold: 1490,
        views: 6800,
        stock: 8,
        warranty: "18 tháng",
        brand: "Breeze",
        badge: "Hot deal",
        shortDescription:
          "Gọn nhẹ cho sinh viên, học online và văn phòng cơ bản.",
        description:
          "Breeze 13 Air tập trung vào trải nghiệm mượt mà hàng ngày, thiết kế gọn nhẹ và mức giá dễ tiếp cận cho người dùng phổ thông.",
        images: [
          "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
        ],
        tags: ["Giá tốt", "Học tập", "Office"],
      },
      {
        name: "Neo 16 Max",
        category: "Laptop",
        collection: "best",
        price: 35990000,
        compareAtPrice: 39990000,
        rating: 4.9,
        sold: 910,
        views: 4500,
        stock: 5,
        warranty: "24 tháng",
        brand: "Neo",
        badge: "Premium",
        shortDescription:
          "Hiệu năng cao, màn hình đẹp, dành cho game và sáng tạo.",
        description:
          "Neo 16 Max dành cho người dùng cần sức mạnh xử lý cao, phù hợp chơi game, dựng nội dung và làm việc đa nhiệm nặng.",
        images: [
          "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80",
        ],
        tags: ["Gaming", "Creator", "Metal body"],
      },
      {
        name: "Zen 14 Ultra",
        category: "Laptop",
        collection: "featured",
        price: 23990000,
        compareAtPrice: 26990000,
        rating: 4.7,
        sold: 760,
        views: 5900,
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
      // Thêm các sản phẩm khác để có nhiều dữ liệu
      {
        name: "ProBook 15 Standard",
        category: "Laptop",
        collection: "featured",
        price: 18990000,
        compareAtPrice: 21990000,
        rating: 4.5,
        sold: 620,
        views: 3200,
        stock: 15,
        warranty: "12 tháng",
        brand: "ProBook",
        badge: "Popular",
        shortDescription: "Laptop chuẩn văn phòng với hiệu năng ổn định.",
        description:
          "ProBook 15 Standard là dòng laptop phổ biến, phù hợp cho công việc văn phòng, học tập và nhu cầu cơ bản.",
        images: [
          "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=80",
        ],
        tags: ["Office", "Reliable", "Good Value"],
      },
      {
        name: "UltraLight 12 Portable",
        category: "Laptop",
        collection: "newest",
        price: 14990000,
        compareAtPrice: 16990000,
        rating: 4.4,
        sold: 450,
        views: 7100,
        stock: 20,
        warranty: "12 tháng",
        brand: "UltraLight",
        badge: "New",
        shortDescription: "Siêu nhẹ, dùng du lịch và di chuyển.",
        description:
          "UltraLight 12 Portable là máy tính xách tay siêu nhẹ, lý tưởng cho những ai thường xuyên di chuyển.",
        images: [
          "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
        ],
        tags: ["Ultra-Portable", "Lightweight", "Travel"],
      },
      {
        name: "GamerZ RTX 4090",
        category: "Laptop",
        collection: "best",
        price: 45990000,
        compareAtPrice: 49990000,
        rating: 4.9,
        sold: 320,
        views: 8900,
        stock: 3,
        warranty: "24 tháng",
        brand: "GamerZ",
        badge: "Top Performance",
        shortDescription: "Gaming laptop cao cấp với RTX 4090.",
        description:
          "GamerZ RTX 4090 là dòng gaming laptop hàng đầu, cung cấp hiệu năng vô địch cho gaming và rendering.",
        images: [
          "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80",
        ],
        tags: ["Gaming", "RTX 4090", "High-End"],
      },
      {
        name: "BusinessElite Pro",
        category: "Laptop",
        collection: "featured",
        price: 32990000,
        compareAtPrice: 36990000,
        rating: 4.8,
        sold: 850,
        views: 4200,
        stock: 9,
        warranty: "24 tháng",
        brand: "BusinessElite",
        badge: "Corporate Choice",
        shortDescription: "Laptop dành cho doanh nhân chuyên nghiệp.",
        description:
          "BusinessElite Pro được thiết kế dành cho các chuyên gia business với bảo mật cao và hiệu năng ổn định.",
        images: [
          "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80",
        ],
        tags: ["Business", "Security", "Professional"],
      },
      {
        name: "Developer Studio 17",
        category: "Laptop",
        collection: "newest",
        price: 31990000,
        compareAtPrice: 35990000,
        rating: 4.7,
        sold: 480,
        views: 6200,
        stock: 12,
        warranty: "24 tháng",
        brand: "Developer",
        badge: "New",
        shortDescription: "Laptop dành cho lập trình viên chuyên nghiệp.",
        description:
          "Developer Studio 17 có cấu hình mạnh, pin lâu và hệ thống tản nhiệt tốt cho lập trình viên.",
        images: [
          "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=80",
        ],
        tags: ["Programming", "Developer", "Workstation"],
      },
      {
        name: "Student Budget Value",
        category: "Laptop",
        collection: "sale",
        price: 9990000,
        compareAtPrice: 11990000,
        rating: 4.2,
        sold: 2100,
        views: 9800,
        stock: 30,
        warranty: "12 tháng",
        brand: "Budget",
        badge: "Best Value",
        shortDescription: "Laptop phổ thông giá mềm cho học sinh.",
        description:
          "Student Budget Value là lựa chọn tốt nhất cho sinh viên có ngân sách hạn chế.",
        images: [
          "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=1200&q=80",
        ],
        tags: ["Budget", "Student", "Affordable"],
      },
      {
        name: "Workstation Pro Max",
        category: "Laptop",
        collection: "best",
        price: 52990000,
        compareAtPrice: 59990000,
        rating: 4.9,
        sold: 280,
        views: 3500,
        stock: 2,
        warranty: "36 tháng",
        brand: "Workstation",
        badge: "Professional",
        shortDescription: "Workstation cao cấp cho render, CAD.",
        description:
          "Workstation Pro Max được thiết kế cho các công việc yêu cầu xử lý nặng như rendering, CAD, video production.",
        images: [
          "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
        ],
        tags: ["Workstation", "Professional", "Rendering"],
      },
    ];

    const result = await Product.insertMany(productsData);
    console.log(`✅ Successfully inserted ${result.length} products`);

    // Display inserted products
    console.log("\n📊 Danh sách sản phẩm đã import:");
    console.log("=".repeat(80));
    result.forEach((product, index) => {
      console.log(`${index + 1}. ${product.name}`);
      console.log(`   - Danh mục: ${product.category}`);
      console.log(`   - Giá: ${product.price.toLocaleString("vi-VN")} VNĐ`);
      console.log(`   - Đã bán: ${product.sold} | Xem: ${product.views}`);
      console.log("---");
    });

    console.log("=".repeat(80));
    console.log(
      `\n✅ Seed data thành công! Tổng cộng: ${result.length} sản phẩm\n`,
    );
  } catch (error) {
    console.error("❌ Error seeding data:", error);
  } finally {
    await mongoose.connection.close();
    console.log("✅ Database connection closed");
  }
};

// Run seed
seedProducts();
