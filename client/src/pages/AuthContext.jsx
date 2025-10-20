import React from "react";
import { useAppContext } from "../context/AppContext";

const Navbar = () => {
  const { user, logout, setShowLogin } = useAppContext();
  const role = localStorage.getItem("role") || "user";

  return (
    <nav className="flex justify-between p-4 bg-gray-100">
      <h1 className="font-bold text-xl">🚗 Car Rental</h1>

      {user ? (
        <div className="flex gap-4 items-center">
          <span>
            {user?.name || user?.displayName || user?.email} ({role})
          </span>
          <button
            onClick={logout}
            className="bg-red-500 text-white px-3 py-1 rounded-md"
          >
            Logout
          </button>
        </div>
      ) : (
        <button
          onClick={() => setShowLogin(true)}
          className="bg-primary text-white px-3 py-1 rounded-md"
        >
          Login
        </button>
      )}
    </nav>
  );
};

export default Navbar;
