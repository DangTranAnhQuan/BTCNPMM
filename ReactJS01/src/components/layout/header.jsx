import { useContext, useEffect, useState } from "react";
import {
  UsergroupAddOutlined,
  HomeOutlined,
  SettingOutlined,
  ShoppingOutlined,
} from "@ant-design/icons";
import { Menu } from "antd";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/auth.context";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { auth, setAuth } = useContext(AuthContext);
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
    ...(auth.isAuthenticated
      ? [
          {
            label: <Link to={"/user"}>Users</Link>,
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
