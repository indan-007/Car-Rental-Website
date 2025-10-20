import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const mockDrivers = [
  {
    id: "D001",
    name: "Ruchit B",
    vehicle: "Toyota Camry",
    status: "Online",
    score: 98,
    city: "Mumbai",
    experience: 5,
    verification: "Verified",
  },
  {
    id: "D002",
    name: "Jane Doe",
    vehicle: "Honda Civic",
    status: "Offline",
    score: 92,
    city: "Delhi",
    experience: 3,
    verification: "Pending",
  },
  {
    id: "D003",
    name: "John Smith",
    vehicle: "Ford Mustang",
    status: "On Trip",
    score: 95,
    city: "Bangalore",
    experience: 4,
    verification: "Verified",
  },
];

const ManageDriver = () => {
  const [drivers, setDrivers] = useState(mockDrivers);
  const navigate = useNavigate();

  const getStatusColor = (status) => {
    if (status === "Online") return "bg-green-100 text-green-700";
    if (status === "Offline") return "bg-gray-100 text-gray-700";
    return "bg-blue-100 text-blue-700";
  };

  return (
    <div className="p-6 md:p-10 w-full">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Manage Drivers</h1>
          <p className="text-gray-500">
            Oversee your driver fleet, view performance, and manage accounts.
          </p>
        </div>
        <button
          onClick={() => navigate("/owner/admin/add-driver")}
          className="bg-primary text-white font-semibold px-5 py-2 rounded-md hover:bg-primary-dull transition"
        >
          + Add Driver
        </button>
      </div>

      <div className="bg-white rounded-lg border border-borderColor overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-4 font-semibold">Driver Name</th>
              <th className="p-4 font-semibold">City</th>
              <th className="p-4 font-semibold">Experience (Yrs)</th>
              <th className="p-4 font-semibold">Assigned Vehicle</th>
              <th className="p-4 font-semibold">Verification</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold">Performance Score</th>
              <th className="p-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {drivers.map((driver) => (
              <tr key={driver.id} className="border-t">
                <td className="p-4 font-medium">{driver.name}</td>
                <td className="p-4 text-gray-600">{driver.city}</td>
                <td className="p-4 text-gray-600">{driver.experience}</td>
                <td className="p-4 text-gray-600">{driver.vehicle}</td>
                <td className="p-4 text-gray-600">{driver.verification}</td>
                <td className="p-4">
                  <span
                    className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                      driver.status
                    )}`}
                  >
                    {driver.status}
                  </span>
                </td>
                <td className="p-4 font-medium">{driver.score} / 100</td>
                <td className="p-4">
                  <button className="text-primary hover:underline">
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageDriver;
