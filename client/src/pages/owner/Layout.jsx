import React, { useEffect } from "react";
import Sidebar from "../../components/owner/Sidebar.jsx";
import { Outlet, useNavigate } from "react-router-dom";
import { useAppContext } from "../../context/AppContext.jsx";

const Layout = () => {
  const { authReady } = useAppContext();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authReady) return;

    const storedRole = localStorage.getItem("role") || "user";
    if (storedRole !== "owner") {
      navigate("/");
    }
  }, [authReady, navigate]);

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 bg-gray-50">
        <Outlet />
      </div>
    </div>
  );
};

export default Layout;
