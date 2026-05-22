import { useContext, useEffect, useState } from "react";
import {
  UsergroupAddOutlined,
  HomeOutlined,
  SettingOutlined,
  ShoppingOutlined,
  ShoppingCartOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { Menu, Badge } from "antd";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/auth.context";
import { useCart } from "../context/cart.context";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { auth, setAuth } = useContext(AuthContext);
  const { cart } = useCart();
  const cartQuantity = (cart?.items || []).reduce(
    (s, it) => s + (it.quantity || 0),
    0,
  );

  console.log(">>> check auth: ", auth);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    setCurrent("home");
    setAuth({
      isAuthenticated: false,
      user: {
        email: "",
        name: "",
        role: "",
      },
    });
    navigate("/");
  };

  const items = [
    {
      label: <Link to={"/"}>Home Page</Link>,
      key: "home",
      icon: <HomeOutlined />,
    },
    {
      label: <Link to={"/products"}>Sản phẩm</Link>,
      key: "products",
      icon: <ShoppingOutlined />,
    },
    {
      label: (
        <Link to={"/cart"}>
          <Badge count={cartQuantity} offset={[-5, 5]}>
            Giỏ hàng
          </Badge>
        </Link>
      ),
      key: "cart",
      icon: <ShoppingCartOutlined />,
    },
    ...(auth.isAuthenticated
      ? [
          {
            label: <Link to={"/orders"}>Đơn hàng</Link>,
            key: "orders",
            icon: <FileTextOutlined />,
          },
          {
            label: <Link to={"/user"}>Tài khoản</Link>,
            key: "user",
            icon: <UsergroupAddOutlined />,
          },
        ]
      : []),
    {
      label: `Welcome ${auth?.user?.email ?? ""}`,
      key: "SubMenu",
      icon: <SettingOutlined />,
      children: [
        ...(auth.isAuthenticated
          ? [
              {
                label: <span>Đăng xuất</span>,
                key: "logout",
              },
            ]
          : [
              {
                label: <Link to={"/login"}>Đăng nhập</Link>,
                key: "login",
              },
            ]),
      ],
    },
  ];

  const [current, setCurrent] = useState("home");

  useEffect(() => {
    if (
      location.pathname.startsWith("/products") ||
      location.pathname.startsWith("/product")
    ) {
      setCurrent("products");
      return;
    }

    if (location.pathname.startsWith("/cart")) {
      setCurrent("cart");
      return;
    }

    if (
      location.pathname.startsWith("/orders") ||
      location.pathname.startsWith("/order")
    ) {
      setCurrent("orders");
      return;
    }

    if (location.pathname === "/") {
      setCurrent("home");
      return;
    }

    setCurrent(location.pathname.replace("/", "") || "home");
  }, [location.pathname]);

  const onClick = (e) => {
    console.log("click ", e);

    if (e.key === "logout") {
      handleLogout();
      return;
    }

    setCurrent(e.key);
  };

  return (
    <Menu
      onClick={onClick}
      selectedKeys={[current]}
      mode="horizontal"
      items={items}
    />
  );
};

export default Header;
