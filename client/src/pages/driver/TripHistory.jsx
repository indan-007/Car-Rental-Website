import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const TripHistory = () => {
  const { axios } = useAppContext();
  const [trips, setTrips] = useState([]);

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        // const { data } = await axios.get('/api/driver/trips');
        // setTrips(data.trips);

        // Using mock data for now
        setTrips([
            { id: 1, date: '2025-10-07', from: 'Andheri', to: 'Bandra', fare: 350, status: 'Completed' },
            { id: 2, date: '2025-10-06', from: 'Mira Road', to: 'Dadar', fare: 800, status: 'Completed' },
            { id: 3, date: '2025-10-05', from: 'Boriwali', to: 'Andheri', fare: 450, status: 'Cancelled' }
        ]);
      } catch (error) {
        toast.error("Could not fetch trip history.");
      }
    };
    fetchTrips();
  }, []);

  return (
    <div className="p-6 md:p-10 w-full">
        <h1 className="text-3xl font-bold mb-2">Trip History</h1>
        <p className="text-gray-500 mb-8">View your past trips and earnings.</p>
        
        <div className="bg-white rounded-lg border border-borderColor overflow-hidden">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                    <tr>
                        <th className="p-4 font-semibold">Date</th>
                        <th className="p-4 font-semibold">From</th>
                        <th className="p-4 font-semibold">To</th>
                        <th className="p-4 font-semibold">Fare</th>
                        <th className="p-4 font-semibold">Status</th>
                    </tr>
                </thead>
                <tbody>
                    {trips.length > 0 ? trips.map(trip => (
                        <tr key={trip.id} className="border-t">
                            <td className="p-4">{trip.date}</td>
                            <td className="p-4">{trip.from}</td>
                            <td className="p-4">{trip.to}</td>
                            <td className="p-4 font-medium">₹{trip.fare}</td>
                            <td className="p-4">
                               <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                                 trip.status === 'Completed' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                               }`}>{trip.status}</span>
                            </td>
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan="5" className="text-center p-6 text-gray-500">No trips found in your history.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
  );
};

export default TripHistory;