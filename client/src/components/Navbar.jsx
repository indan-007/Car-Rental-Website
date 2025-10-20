import React, { useState } from "react";
import { assets, menuLinks as exportedMenuLinks } from "../assets/assets.js";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext.jsx";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

const Navbar = () => {
  // Get all necessary values from context, including isDriver and fetchUser
  const { setShowLogin, user, logout, isOwner, isDriver, axios, fetchUser } = useAppContext();

  const location = useLocation();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  // This function allows a regular user to become an owner
  const changeRole = async () => {
    try {
      const { data } = await axios.post('/api/owner/change-role');
      if (data.success) {
        await fetchUser(); // Re-fetch user data to update the role in the app
        toast.success(data.message);
        navigate('/owner'); // Go to owner dashboard after role change
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const menuLinks = exportedMenuLinks.map(link => ({ label: link.name, path: link.path }));

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`flex items-center justify-between px-6 md:px-16 lg:px-24 xl:px-32 py-4 text-gray-600 border-b border-borderColor relative transition-all ${
        location.pathname === "/" && "bg-light"
      }`}
    >
      {/* Logo */}
      <Link to="/">
        <motion.img whileHover={{ scale: 1.05 }} src={assets.logo} alt="logo" className="h-8" />
      </Link>

      {/* Menu */}
      <div
        className={`max-sm:fixed max-sm:h-screen max-sm:w-full max-sm:top-16 max-sm:border-t border-borderColor right-0 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-8 max-sm:p-4 transition-all duration-300 z-50 
        ${location.pathname === "/" ? "bg-light" : "bg-white"} 
        ${open ? "max-sm:translate-x-0" : "max-sm:translate-x-full"}`}
      >
        {menuLinks.map((link, index) => (
          <Link key={index} to={link.path} onClick={() => setOpen(false)}>
            {link.label}
          </Link>
        ))}

        {/* Search bar */}
        <div className="hidden lg:flex items-center text-sm gap-2 max-w-56">
          <input
            type="text"
            className="py-1 w-full bg-transparent outline-none placeholder-gray-500 border-b border-borderColor"
            placeholder="Search cars..."
          />
          <img src={assets.search_icon} alt="Search" />
        </div>

        {/* Buttons */}
        <div className="flex max-sm:flex-col items-center sm:items-center gap-6">

          {/* --- THIS IS THE CORRECTED LOGIC --- */}
          {user && isOwner && (
            <button onClick={() => navigate("/owner")} className="cursor-pointer font-semibold">Dashboard</button>
          )}
          {user && isDriver && (
            <button onClick={() => navigate("/driver")} className="cursor-pointer font-semibold">Dashboard</button>
          )}
          {user && !isOwner && !isDriver && (
             <button onClick={changeRole} className="cursor-pointer font-semibold">List cars</button>
          )}
          {/* ------------------------------------ */}

          <button onClick={() => { user ? logout() : setShowLogin(true) }}
            className="cursor-pointer px-8 py-2 bg-primary hover:bg-primary-dull transition-all text-white rounded-lg">{user ? 'Logout' : 'Login'} </button>
        </div>
      </div>

      {/* Mobile menu button */}
      <button
        className="sm:hidden cursor-pointer z-50"
        aria-label="Menu"
        onClick={() => setOpen(!open)}
      >
        <img src={open ? assets.close_icon : assets.menu_icon} alt="Menu" />
      </button>
    </motion.div>
  );
};

export default Navbar;