import React from 'react';
import { NavLink } from 'react-router-dom';
import { assets } from '../../assets/assets.js';
import { useAppContext } from '../../context/AppContext.jsx'; 

const Sidebar = () => {
  const { user, logout } = useAppContext();

  const activeLink = 'bg-primary/10 border-r-4 border-primary text-primary';
  const normalLink = 'text-gray-500';

  return (
    <div className="h-screen w-64 bg-white border-r border-borderColor flex flex-col shrink-0">
      <div className="p-6">
        {/* Profile Section */}
        <div className="flex items-center gap-3">
          <img src={user?.image || assets.profile_icon} alt="Driver" className="h-12 w-12 rounded-full object-cover" />
          <div>
            <h1 className="font-semibold">{user?.name || 'Driver'}</h1>
            <p className="text-sm text-green-500">Online</p>
          </div>
        </div>
      </div>
      <nav className="flex flex-col mt-4">
        <NavLink to="/driver/dashboard" className={`px-6 py-3 flex items-center gap-3 ${window.location.pathname.includes('dashboard') ? activeLink : normalLink}`}>
          <img src={assets.dashboard_icon} alt="Dashboard" className="h-5 w-5" />
          Dashboard
        </NavLink>
        <NavLink to="/driver/trip-history" className={`px-6 py-3 flex items-center gap-3 ${window.location.pathname.includes('trip-history') ? activeLink : normalLink}`}>
          <img src={assets.list_icon} alt="Trip History" className="h-5 w-5" />
          Trip History
        </NavLink>
      </nav>
      <div className="mt-auto p-6">
        <button onClick={logout} className="w-full text-left px-6 py-3 flex items-center gap-3 text-gray-500 hover:bg-gray-100 rounded-md">
           <img src={assets.logout_icon} alt="Logout" className="h-5 w-5" />
           Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;