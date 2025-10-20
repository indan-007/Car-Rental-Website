import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

axios.defaults.baseURL = "http://localhost:5000";
axios.defaults.withCredentials = true;
axios.defaults.timeout = 30000;
axios.defaults.headers.common["Authorization"] = `Bearer ${localStorage.getItem("token")}`;

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const navigate = useNavigate();
  const currency = "INR";

  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [cars, setCars] = useState([]);
  const [role, setRole] = useState(localStorage.getItem("role") || "user");

  const isOwner = role === "owner";
  const isDriver = role === "driver";

  const fetchUser = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const { data } = await axios.get("/api/users/data");
      if (data.success) {
        setUser(data.user);

        const newRole = data.user?.role || localStorage.getItem("role") || "user";
        setRole(newRole);
        localStorage.setItem("role", newRole);

        setToken(token);
        return data.user;
      } else {
        navigate("/");
        return null;
      }
    } catch (error) {
      toast.error(error.message);
      return null;
    }
  };

  const runFetchUser = async () => {
    try {
      await fetchUser();
    } finally {
      setAuthReady(true);
    }
  };

  const fetchCars = async () => {
    try {
      const { data } = await axios.get("/api/cars");
      data.success ? setCars(data.cars) : toast.error(data.message);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setToken(null);
    setUser(null);
    setRole("user");
    axios.defaults.headers.common["Authorization"] = "";
    toast.success("You have been logged out");
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    setToken(token);
    fetchCars();
    if (!token) setAuthReady(true);
  }, []);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      runFetchUser();
    }
  }, [token]);

  const value = {
    navigate,
    currency,
    axios,
    user,
    setUser,
    token,
    setToken,
    isOwner,
    isDriver,
    role,
    setRole,
    authReady,
    fetchUser,
    showLogin,
    setShowLogin,
    logout,
    fetchCars,
    cars,
    setCars,
    pickupDate,
    setPickupDate,
    returnDate,
    setReturnDate,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  return useContext(AppContext);
};
