import React from "react";
import { assets } from "../assets/assets";
import { useNavigate } from "react-router-dom";
import { formatCurrency } from "../utils/currency";

const CarCard = ({ car }) => {
  const currency = import.meta.env.VITE_CURRENCY;
  const navigate = useNavigate();

  return (
    <div
      onClick={() => {
        navigate(`/car-details/${car._id}`);
        window.scrollTo(0, 0);
      }}
      className="group bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer"
    >
      <div className="relative h-56 overflow-hidden">
        <img
          src={car.image}
          alt={`${car.brand} ${car.model}`}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Availability badge */}
        {(car.isAvailable || car.available) && (
          <div className="absolute top-3 left-3 bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-semibold shadow">
            Available Now
          </div>
        )}

        {/* Price pill */}
        <div className="absolute bottom-4 right-4 bg-black text-white px-3 py-2 rounded-lg text-sm shadow-lg">
          <span className="font-semibold">
            {formatCurrency(currency, car.pricePerDay)}
          </span>
          <span className="text-xs ml-1"> / day</span>
        </div>
      </div>

      <div className="p-6">
        <div className="mb-4">
          <h3 className="text-xl font-semibold mb-1">
            {car.brand} {car.model}
          </h3>
          <p className="text-gray-600">
            {car.category}, {car.year}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center text-gray-600">
            <img src={assets.users_icon} alt="Seats" className="h-5 w-5 mr-2" />
            <span>{car.seating_capacity} Seats</span>
          </div>
          <div className="flex items-center text-gray-600">
            <img src={assets.fuel_icon} alt="Fuel" className="h-5 w-5 mr-2" />
            <span>{car.fuel_type} Fuel</span>
          </div>
          <div className="flex items-center text-gray-600">
            <img
              src={assets.car_icon}
              alt="Transmission"
              className="h-5 w-5 mr-2"
            />
            <span>{car.transmission}</span>
          </div>
          <div className="flex items-center text-gray-600">
            <img
              src={assets.location_icon}
              alt="Location"
              className="h-5 w-5 mr-2"
            />
            <span>{car.location}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarCard;
