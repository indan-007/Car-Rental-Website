import React, { useEffect } from 'react';
// This path now correctly and unambiguously points to the driver's sidebar
import Sidebar from '../../components/driver/Sidebar.jsx';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext.jsx';

const Layout = () => {
  const { isDriver, authReady } = useAppContext();
  const navigate = useNavigate();

  useEffect(() => {
    if (authReady && !isDriver) {
      navigate('/');
    }
  }, [isDriver, authReady, navigate]);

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