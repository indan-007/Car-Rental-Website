import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import Login from "./components/Login.jsx";
import { Toaster } from "react-hot-toast";
import { useAppContext } from "./context/AppContext.jsx";
import Cars from "./pages/Cars.jsx";
import MyBookings from "./pages/MyBookings.jsx";
import CarDetails from "./pages/CarDetails.jsx";
import Rental from "./pages/Rental.jsx";

// Owner & Admin Imports
import OwnerLayout from "./pages/owner/Layout.jsx";
import OwnerDashboard from "./pages/owner/Dashboard.jsx";
import AddCar from "./pages/owner/AddCar.jsx";
import ManageCars from "./pages/owner/ManageCars.jsx";
import ManageBookingsOwner from "./pages/owner/ManageBookings.jsx";
import AddDriver from "./pages/owner/admin/AddDriver.jsx";
import ManageDriver from "./pages/owner/admin/ManageDriver.jsx";

// Driver Imports
import DriverLayout from "./pages/driver/Layout.jsx";
import DriverDashboard from "./pages/driver/Dashboard.jsx";
import DriverTripHistory from "./pages/driver/TripHistory.jsx";

const App = () => {
  const { showLogin } = useAppContext();
  const location = useLocation();

  const isAdminArea =
    location.pathname.startsWith("/owner") ||
    location.pathname.startsWith("/driver");

  return (
    <div className="min-h-screen bg-white">
      <Toaster position="top-center" reverseOrder={false} />
      {!isAdminArea && <Navbar />}
      {showLogin && <Login />}
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/rental" element={<Rental />} />
        <Route path="/cars" element={<Cars />} />
        <Route path="/car-details/:id" element={<CarDetails />} />
        <Route path="/my-bookings" element={<MyBookings />} />

        {/* Owner and Admin Routes */}
        <Route path="/owner" element={<OwnerLayout />}>
          <Route index element={<OwnerDashboard />} />
          <Route path="dashboard" element={<OwnerDashboard />} />
          <Route path="add-car" element={<AddCar />} />
          <Route path="manage-cars" element={<ManageCars />} />
          <Route path="manage-bookings" element={<ManageBookingsOwner />} />

          {/* CORRECTED: Admin routes are now NESTED inside owner */}
          <Route path="admin/add-driver" element={<AddDriver />} />
          <Route path="admin/manage-drivers" element={<ManageDriver />} />
        </Route>

        {/* Driver Routes */}
        <Route path="/driver" element={<DriverLayout />}>
          <Route index element={<DriverDashboard />} />
          <Route path="dashboard" element={<DriverDashboard />} />
          <Route path="trip-history" element={<DriverTripHistory />} />
        </Route>
      </Routes>
      {!isAdminArea && <Footer />}
    </div>
  );
};

export default App;
