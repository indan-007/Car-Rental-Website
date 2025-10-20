import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext.jsx';
import toast from 'react-hot-toast';

// --- Helper Components for a Cleaner Layout ---

// Map Placeholder Component
const MapPlaceholder = () => (
  <div className="w-full h-full bg-gray-200 flex items-center justify-center">
    <p className="text-gray-500">Map and Real-Time Tracking Area</p>
  </div>
);

// Trip Request Card Component
const TripCard = ({ request, onAccept, onDecline }) => {
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer(t => t - 1), 1000);
      return () => clearInterval(interval);
    } else {
      onDecline(); // Auto-decline when timer runs out
    }
  }, [timer, onDecline]);

  return (
    <div className="absolute top-4 left-4 right-4 bg-white p-4 rounded-lg shadow-lg border z-10 animate-slide-down">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-2xl font-bold text-primary">₹{request.fare}</h3>
          <p className="text-gray-600">{request.time} min · {request.distance} km</p>
        </div>
        <div className="text-right">
            <p className="font-semibold">{request.riderName}</p>
            <p className="text-sm text-gray-500">⭐ {request.riderRating}</p>
        </div>
      </div>
      <div className="my-3">
          <p><strong>From:</strong> {request.from}</p>
          <p><strong>To:</strong> {request.to}</p>
      </div>
      <div className="flex gap-3 mt-4">
        <button onClick={onAccept} className="flex-1 bg-green-500 text-white font-bold py-3 rounded-md hover:bg-green-600 transition">
          Accept
        </button>
        <button onClick={onDecline} className="flex-1 bg-red-500 text-white font-bold py-3 rounded-md hover:bg-red-600 transition">
          Decline ({timer}s)
        </button>
      </div>
    </div>
  );
};


// Main Dashboard Component
const Dashboard = () => {
  const { axios, user } = useAppContext();
  const [driverStatus, setDriverStatus] = useState('Offline');
  const [currentRequest, setCurrentRequest] = useState(null);

  // Mock data to simulate a new trip request
  useEffect(() => {
    if (driverStatus === 'Online') {
      const mockRequest = {
        id: 1, fare: 450, time: 25, distance: 15,
        from: 'Mumbai Airport (BOM)', to: 'Gateway of India',
        riderName: 'Ruchit', riderRating: 4.8
      };
      // Simulate receiving a request after 5 seconds of going online
      const timer = setTimeout(() => setCurrentRequest(mockRequest), 5000);
      return () => clearTimeout(timer);
    } else {
        setCurrentRequest(null);
    }
  }, [driverStatus]);

  const handleStatusToggle = () => {
    const newStatus = driverStatus === 'Offline' ? 'Online' : 'Offline';
    setDriverStatus(newStatus);
    toast.success(`You are now ${newStatus}`);
  };

  const handleAcceptRequest = () => {
    toast.success("Trip accepted! Navigating to pickup.");
    // Here you would transition to an "active trip" view
    setCurrentRequest(null); 
  };
  
  const handleDeclineRequest = () => {
    toast.error("Trip declined.");
    setCurrentRequest(null);
  };

  return (
    <div className="relative h-screen flex flex-col">
        {/* Header with Online/Offline Toggle */}
        <header className="bg-white p-4 border-b flex justify-between items-center z-20">
            <h1 className="text-xl font-bold">Welcome, {user?.name || 'Driver'}</h1>
            <div className="flex items-center gap-4">
                <span className={`font-bold ${driverStatus === 'Online' ? 'text-green-600' : 'text-gray-500'}`}>
                    {driverStatus}
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={driverStatus === 'Online'} onChange={handleStatusToggle} className="sr-only peer" />
                    <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-primary"></div>
                </label>
            </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-grow relative">
            {currentRequest && (
                <TripCard 
                    request={currentRequest} 
                    onAccept={handleAcceptRequest}
                    onDecline={handleDeclineRequest}
                />
            )}
            <MapPlaceholder />
        </main>

        {/* Persistent Bottom Bar for Earnings & Safety */}
        <footer className="bg-white border-t p-3 flex justify-around items-center z-20">
            <button className="flex flex-col items-center text-gray-600 hover:text-primary">
                {/* SVG for Earnings */}
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                <span className="text-xs">Earnings</span>
            </button>
            <button className="flex flex-col items-center text-gray-600 hover:text-red-500">
                {/* SVG for Safety */}
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                <span className="text-xs">Safety</span>
            </button>
        </footer>
    </div>
  );
};

export default Dashboard;

