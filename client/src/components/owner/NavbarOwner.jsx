import React from "react";
import { assets } from "../../assets/assets";
import { Link } from "react-router-dom";
import { useAppContext } from "../../context/AppContext";

const NavbarOwner = () => {
  // Read logged-in user from context
  const { user } = useAppContext();

  return (
    <div className="flex items-center justify-between px-6 md:px-10 py-4 text-gray-500 border-b border-borderColor relative transition-all">
      {/* Logo */}
      <Link to="/">
        <img src={assets.logo} alt="CarRental Logo" className="h-7" />
      </Link>

      {/* User Greeting: prefer name, fallback to email local-part, then 'Owner' */}
      <p>
        Welcome,{" "}
        {(user && (user.name || (user.email && user.email.split("@")[0]))) ||
          "Owner"}
      </p>
    </div>
  );
};

export default NavbarOwner;
