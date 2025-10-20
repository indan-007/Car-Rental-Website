import { useState, useEffect, useRef } from "react";
import { BsGeoAlt, BsClock, BsPerson } from "react-icons/bs";
import { loadGoogleMapsScript } from "../utils/googleMapsLoader";

const Rental = () => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const geocoderRef = useRef(null);
  const markersRef = useRef([]);
  const [error, setError] = useState(null);
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [pickupTime, setPickupTime] = useState("now");
  const [passengers, setPassengers] = useState(1);
  const [isMapReady, setIsMapReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_KEY;
    const mapId = import.meta.env.VITE_MAP_ID;

    loadGoogleMapsScript(apiKey)
    loadGoogleMapsScript(apiKey)
      .then((google) => {
        if (!mounted) return;
        if (google?.maps && mapRef.current) {
          const map = new window.google.maps.Map(mapRef.current, {
            center: { lat: 19.2183, lng: 72.9781 }, // Mumbai
            zoom: 13,
          });

          // Vehicle types
          const vehicleTypes = [
            "Cars Go",
            "Cars XL",
            "Cars Premier",
            "Car Pet",
            "Car Sedan"
          ];

          // Generate random markers
          for (let i = 0; i < 20; i++) {
            const type = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
            // Random location near Mumbai
            const lat = 19.2183 + (Math.random() - 0.5) * 0.08;
            const lng = 72.9781 + (Math.random() - 0.5) * 0.08;
            new window.google.maps.Marker({
              position: { lat, lng },
              map,
              title: type,
              label: {
                text: type,
                color: "#333",
                fontSize: "12px"
              }
            });
          }
        }
      })
      .catch((err) => {
        if (mounted) setError(err.message || String(err));
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Helper: clear existing markers
  const clearMarkers = () => {
    if (markersRef.current && markersRef.current.length) {
      markersRef.current.forEach((m) => m.setMap(null));
      markersRef.current = [];
              script.onload = () => {
                if (window.google?.maps && mapRef.current) {
                  const map = new window.google.maps.Map(mapRef.current, {
                    center: { lat: 19.2183, lng: 72.9781 }, // Mumbai
                    zoom: 13,
                  });

                  // Vehicle types
                  const vehicleTypes = [
                    "Cars Go",
                    "Cars XL",
                    "Cars Premier",
                    "Car Pet",
                    "Car Sedan"
                  ];

                  // Generate random markers
                  for (let i = 0; i < 20; i++) {
                    const type = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
                    // Random location near Mumbai
                    const lat = 19.2183 + (Math.random() - 0.5) * 0.08;
                    const lng = 72.9781 + (Math.random() - 0.5) * 0.08;
                    new window.google.maps.Marker({
                      position: { lat, lng },
                      map,
                      title: type,
                      label: {
                        text: type,
                        color: "#333",
                        fontSize: "12px"
                      }
                    });
                  }
                }
              };
        }
      });
    });
  };

  // Search handler: geocode pickup & destination, place markers and fit bounds
  const handleSearch = async () => {
    if (!isMapReady) return setError("Map is still loading");
    clearMarkers();

    const map = mapInstanceRef.current;
    const bounds = new window.google.maps.LatLngBounds();

    try {
      const locations = [];
      if (pickup) {
        const loc = await geocodeAddress(pickup);
        locations.push({ loc, label: "Pickup" });
      }
      if (destination) {
        const loc = await geocodeAddress(destination);
        locations.push({ loc, label: "Destination" });
      }

      if (locations.length === 0) {
        return setError("Please enter pickup or destination");
      }

      locations.forEach(({ loc, label }) => {
        const marker = new window.google.maps.Marker({
          position: loc,
          map,
          title: label,
        });
        markersRef.current.push(marker);
        bounds.extend(loc);
      });

      if (locations.length === 1) {
        map.panTo(locations[0].loc);
        map.setZoom(14);
      } else {
        map.fitBounds(bounds, 100);
      }
    } catch (err) {
      setError(err.message || "Failed to locate places");
    }
  };

  if (error) {
    return <div className="p-4 text-red-600">{error}</div>;
  }

  return (
    <div className="flex h-[calc(100vh-80px)]">
      {/* Left Panel */}
      <div className="w-96 p-6 bg-white shadow-lg z-10">
        <h1 className="text-2xl font-semibold mb-6">Find a trip</h1>

        {/* Pickup Location */}
        <div className="mb-4">
          <div className="relative">
            <input
              id="pickup-input"
              type="text"
              placeholder="Enter pickup location"
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              className="w-full p-3 pl-10 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <BsGeoAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          </div>
        </div>

        {/* Destination */}
        <div className="mb-4">
          <div className="relative">
            <input
              id="destination-input"
              type="text"
              placeholder="Enter destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full p-3 pl-10 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <BsGeoAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          </div>
        </div>

        {/* Pickup Time */}
        <div className="mb-4">
          <div className="relative">
            <select
              value={pickupTime}
              onChange={(e) => setPickupTime(e.target.value)}
              className="w-full p-3 pl-10 bg-gray-50 border border-gray-200 rounded-lg appearance-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="now">Pick up now</option>
              <option value="schedule">Schedule for later</option>
            </select>
            <BsClock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          </div>
        </div>

        {/* Passengers */}
        <div className="mb-6">
          <div className="relative">
            <select
              value={passengers}
              onChange={(e) => setPassengers(Number(e.target.value))}
              className="w-full p-3 pl-10 bg-gray-50 border border-gray-200 rounded-lg appearance-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={1}>For me</option>
              <option value={2}>2 passengers</option>
              <option value={3}>3 passengers</option>
              <option value={4}>4 passengers</option>
            </select>
            <BsPerson className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          </div>
        </div>

        {/* Search Button */}
        <button
          onClick={handleSearch}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          Search
        </button>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <div
          ref={mapRef}
          className="absolute inset-0"
          style={{ background: "#f0f0f0" }}
        />
      </div>
    </div>
  );
};

export default Rental;
