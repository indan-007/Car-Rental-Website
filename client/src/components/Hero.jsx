import React from "react"
import { assets } from "../assets/assets"
import { useAppContext } from "../context/AppContext"
import { useNavigate } from "react-router-dom"
import { motion } from "motion/react"

const Hero = () => {
  const [pickupLocation, setPickupLocation] = React.useState("");

  const { pickupDate, setPickupDate, returnDate, setReturnDate } = useAppContext()
  const navigate = useNavigate()

  const cityList = ["Mumbai", "Delhi", "Bangalore", "Chennai", "Hyderabad"];

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(
      `/cars?pickUpLocation=${pickupLocation}&pickupDate=${pickupDate}&returnDate=${returnDate}`
    ); 
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="min-h-screen flex flex-col items-center justify-center gap-14 bg-light text-center overflow-hidden"
    >
      {/* Heading */}
      <motion.h1
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="text-4xl md:text-5xl font-semibold"
      >
        Luxury Cars on Rent
      </motion.h1>

      {/* Form */}
      <motion.form
        onSubmit={handleSearch}
        initial={{ scale: 0.95, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="flex flex-col md:flex-row items-start md:items-center justify-between p-6 rounded-lg md:rounded-full w-full max-w-80 md:max-w-200 bg-white shadow-[0px_8px_20px_rgba(0,0,0,0.1)] gap-6"
      >
        {/* Pickup Location */}
        <div className="flex flex-col items-start gap-2 w-full md:w-auto">
          <label className="text-sm font-medium text-gray-600">
            Pickup Location
          </label>
          <select
            required
            value={pickupLocation}
            onChange={(e) => setPickupLocation(e.target.value)}
            className="border rounded px-3 py-2 w-full md:w-40"
          >
            <option value="">Select Location</option>
            {cityList.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        {/* Pickup Date */}
        <div className="flex flex-col items-start gap-2">
          <label
            htmlFor="pickup-date"
            className="text-sm font-medium text-gray-600"
          >
            Pick-up Date
          </label>
          <input
            value={pickupDate}
            onChange={(e) => setPickupDate(e.target.value)}
            type="date"
            id="pickup-date"
            min={new Date().toISOString().split("T")[0]}
            className="border rounded px-3 py-2 text-sm text-gray-500"
            required
          />
        </div>

        {/* Return Date */}
        <div className="flex flex-col items-start gap-2">
          <label
            htmlFor="return-date"
            className="text-sm font-medium text-gray-600"
          >
            Return Date
          </label>
          <input
            value={returnDate}
            onChange={(e) => setReturnDate(e.target.value)}  
            type="date"
            id="return-date"
            className="border rounded px-3 py-2 text-sm text-gray-500"
            required
          />
        </div>

        {/* Search Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center justify-center gap-1 px-9 py-3 bg-primary hover:bg-primary-dull text-white rounded-full shadow-md cursor-pointer"
        >
          <img src={assets.search_icon} alt="Search" className="brightness-300" />
          Search
        </motion.button>
      </motion.form>

      {/* Hero Car Image */}
      <motion.img
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        src={assets.main_car}
        alt="cars"
        className="max-h-74 object-contain"
      />
    </motion.div>
  );
};

export default Hero;
