import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { assets } from "../assets/assets";
import { formatCurrency } from "../utils/currency";
import Loader from "../pages/Loader";
import toast from "react-hot-toast";
import { useAppContext } from "../context/AppContext";
import { motion } from "motion/react";

const CarDetails = () => {
  const { id } = useParams();
  const { cars, axios, pickupDate, setPickupDate, returnDate, setReturnDate } =
    useAppContext();

  const navigate = useNavigate();
  const [car, setCar] = useState(null);

  const currency = import.meta.env.VITE_CURRENCY;
  const googleApiKey = import.meta.env.VITE_GOOGLE_MAPS_KEY;

  // Map refs and state for route planner
  const mapRef = useRef(null);
  const originInputRef = useRef(null); // Ref for the new element
  const destInputRef = useRef(null); // Ref for the new element
  const [mapReady, setMapReady] = useState(false);
  const [routeVisible, setRouteVisible] = useState(false);
  const [routeInfo, setRouteInfo] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post("/api/bookings/create", {
        car: id,
        pickupDate,
        returnDate,
      });

      if (data.success) {
        toast.success(data.message);
        navigate("/my-bookings");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    setCar(cars.find((car) => car._id === id));
  }, [cars, id]);

  // Load Google Maps script dynamically
  useEffect(() => {
    if (!googleApiKey) return;

    if (window.google && window.google.maps && window.google.maps.places) {
      setMapReady(true);
      return;
    }

    const scriptId = "google-maps-script";
    const existingScript = document.getElementById(scriptId);
    if (existingScript) {
      // If script exists but map is not ready, wait for it to load
      existingScript.addEventListener("load", () => setMapReady(true));
      return;
    }

    const script = document.createElement("script");
    script.id = scriptId;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${googleApiKey}&libraries=places&loading=async`;
    script.onload = () => setMapReady(true);
    script.onerror = () => console.error("Failed to load Google Maps script.");
    document.head.appendChild(script);
  }, [googleApiKey]);

  // Initialize map and route planner when ready
  useEffect(() => {
    if (!mapReady || !mapRef.current) return;

    const defaultCenter = { lat: 19.075983, lng: 72.877655 }; // Mumbai
    const map = new window.google.maps.Map(mapRef.current, {
      center: defaultCenter,
      zoom: 11,
      mapId: "CAR_RENTAL_MAP", // Recommended for advanced markers
    });

    const directionsService = new window.google.maps.DirectionsService();
    // suppressMarkers removes the default red pins so we can render custom markers
    const directionsRenderer = new window.google.maps.DirectionsRenderer({
      map,
      suppressMarkers: true,
    });

    // Car marker and animation state
    let carMarker = null;
    let routeCoords = [];
    let animIndex = 0;
    let animReq = null;

    const createCarMarker = (position) => {
      if (carMarker) carMarker.setMap(null);
      carMarker = new window.google.maps.Marker({
        position,
        map,
        title: "Car",
        icon: {
          url: "https://img.icons8.com/color/48/000000/car.png",
          scaledSize: new window.google.maps.Size(40, 40),
        },
      });
    };

    // --- Fleet simulation (many nearby cars) ---
    const fleetMarkers = [];
    let fleetInterval = null;

    const randomOffset = (radiusMeters) => {
      // Returns random offset in degrees approx for small distances
      const r = radiusMeters / 111320; // approx degrees per meter
      const u = Math.random();
      const v = Math.random();
      const w = r * Math.sqrt(u);
      const t = 2 * Math.PI * v;
      const x = w * Math.cos(t);
      const y = w * Math.sin(t);
      return { lat: y, lng: x };
    };

    const spawnFleet = (center, count = 16) => {
      // remove existing
      fleetMarkers.forEach((m) => m.setMap(null));
      fleetMarkers.length = 0;

      for (let i = 0; i < count; i++) {
        const off = randomOffset(2000 + Math.random() * 3000); // 2-5km
        const pos = { lat: center.lat + off.lat, lng: center.lng + off.lng };
        const m = new window.google.maps.Marker({
          position: pos,
          map,
          icon: {
            url: "https://img.icons8.com/ios-filled/50/000000/car--v1.png",
            scaledSize: new window.google.maps.Size(26, 26),
          },
          title: `Car ${i + 1}`,
        });
        fleetMarkers.push(m);
      }

      // start simple jitter animation
      if (fleetInterval) clearInterval(fleetInterval);
      fleetInterval = setInterval(() => {
        fleetMarkers.forEach((m) => {
          const cur = m.getPosition();
          const off = randomOffset(50); // small move
          m.setPosition({ lat: cur.lat() + off.lat, lng: cur.lng() + off.lng });
        });
      }, 2000);
    };

    const clearFleet = () => {
      if (fleetInterval) clearInterval(fleetInterval);
      fleetMarkers.forEach((m) => m.setMap(null));
      fleetMarkers.length = 0;
    };

    // Estimate ETA in minutes between two LatLngs using straight-line approx and avg speed
    const estimateEtaMinutes = (a, b, speedKmph = 30) => {
      const toRad = (v) => (v * Math.PI) / 180;
      const R = 6371; // km
      const dLat = toRad(b.lat - a.lat);
      const dLon = toRad(b.lng - a.lng);
      const lat1 = toRad(a.lat);
      const lat2 = toRad(b.lat);
      const aa =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.sin(dLon / 2) *
          Math.sin(dLon / 2) *
          Math.cos(lat1) *
          Math.cos(lat2);
      const c = 2 * Math.atan2(Math.sqrt(aa), Math.sqrt(1 - aa));
      const distKm = R * c;
      const minutes = (distKm / speedKmph) * 60;
      return Math.max(1, Math.round(minutes));
    };

    // InfoWindow for nearest vehicle ETA
    let nearestInfo = new window.google.maps.InfoWindow();

    const animateCar = () => {
      if (!routeCoords || routeCoords.length === 0) return;
      if (animIndex >= routeCoords.length) {
        cancelAnimationFrame(animReq);
        return;
      }
      const pos = routeCoords[animIndex];
      carMarker && carMarker.setPosition(pos);
      map.panTo(pos);
      animIndex += 1;
      animReq = requestAnimationFrame(animateCar);
    };

    const originLocationRef = React.useRef(null);
    const destLocationRef = React.useRef(null);

    const calculateAndDisplayRoute = () => {
      if (originLocationRef.current && destLocationRef.current) {
        directionsService.route(
          {
            origin: originLocationRef.current,
            destination: destLocationRef.current,
            travelMode: window.google.maps.TravelMode.DRIVING,
          },
          (result, status) => {
            if (status === "OK") {
              directionsRenderer.setDirections(result);
              setRouteVisible(true);

              // extract overview path and convert to plain lat/lng for animation
              const overviewPath = result.routes[0].overview_path || [];
              routeCoords = overviewPath.map((p) => ({
                lat: p.lat(),
                lng: p.lng(),
              }));

              // place car at start and animate
              if (routeCoords.length) {
                createCarMarker(routeCoords[0]);
                animIndex = 0;
                animateCar();
              }

              // set distance/ETA info
              const leg = result.routes[0].legs[0];
              setRouteInfo({
                distance: leg.distance.text,
                duration: leg.duration.text,
              });

              // spawn fleet around current map center to simulate nearby cars
              try {
                const center = map.getCenter && map.getCenter();
                if (center) {
                  spawnFleet({ lat: center.lat(), lng: center.lng() });
                }

                // find nearest fleet marker and show ETA
                if (fleetMarkers && fleetMarkers.length) {
                  const originLatLng = {
                    lat: leg.start_location.lat(),
                    lng: leg.start_location.lng(),
                  };
                  let nearest = null;
                  let nearestDist = Infinity;
                  fleetMarkers.forEach((m) => {
                    const p = m.getPosition();
                    const d =
                      (p.lat() - originLatLng.lat) ** 2 +
                      (p.lng() - originLatLng.lng) ** 2;
                    if (d < nearestDist) {
                      nearestDist = d;
                      nearest = m;
                    }
                  });
                  if (nearest) {
                    const p = nearest.getPosition();
                    const etaMins = estimateEtaMinutes(originLatLng, {
                      lat: p.lat(),
                      lng: p.lng(),
                    });
                    nearestInfo.setContent(
                      `<div style="font-weight:600">${etaMins} min</div><div style="font-size:12px">From ${leg.start_address}</div>`
                    );
                    nearestInfo.open({ map, anchor: nearest });
                  }
                }
              } catch (e) {
                console.error(e);
              }
            } else {
              console.error(`Directions request failed due to ${status}`);
            }
          }
        );
      }
    };

    // We will not auto-calculate route on placechange. Instead the user clicks
    // the 'Show Route' button which reads the selected places from the
    // gmp-place-autocomplete elements and runs calculateAndDisplayRoute().
    // Keep a small helper to read the selected place from the custom element.
    const originElement = originInputRef.current;
    const destElement = destInputRef.current;

    const readSelectedPlaces = () => {
      const originPlace = originElement?.place ?? null;
      const destPlace = destElement?.place ?? null;
      originLocationRef.current = originPlace?.geometry?.location ?? null;
      destLocationRef.current = destPlace?.geometry?.location ?? null;
      return { originPlace, destPlace };
    };

    // Expose a method on the window to trigger the route calculation from the UI
    window._car_rental_readPlaces = readSelectedPlaces;
    window._car_rental_showRoute = calculateAndDisplayRoute;

    return () => {
      try {
        delete window._car_rental_readPlaces;
        delete window._car_rental_showRoute;
      } catch (e) {}
    };
  }, [mapReady]);

  if (!car) return <Loader />;

  return (
    <div className="px-6 md:px-16 lg:px-24 xl:px-32 mt-16">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 mb-6 text-gray-500 cursor-pointer"
      >
        <img
          src={assets.arrow_icon}
          alt="Back"
          className="rotate-180 opacity-65"
        />
        Back to all cars
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
        {/* Left: Car Image & Details */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-2"
        >
          <motion.img
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            src={car.image}
            alt={`${car.brand} ${car.model}`}
            className="w-full h-auto md:max-h-100 object-cover rounded-xl mb-6 shadow-md"
          />

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="space-y-6"
          >
            <div>
              <h1 className="text-3xl font-bold">
                {car.brand} {car.model}
              </h1>
              <p className="text-gray-500 text-lg">
                {car.category} · {car.year}
              </p>
            </div>

            <hr className="border-borderColor my-6" />

            {/* Specs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                {
                  icon: assets.users_icon,
                  text: `${car.seating_capacity} Seats`,
                },
                { icon: assets.fuel_icon, text: car.fuel_type },
                { icon: assets.car_icon, text: car.transmission },
                { icon: assets.location_icon, text: car.location },
              ].map(({ icon, text }) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  key={text}
                  className="flex flex-col items-center bg-light p-4 rounded-lg"
                >
                  <img src={icon} alt={text} className="h-5 mb-2" />
                  {text}
                </motion.div>
              ))}
            </div>

            {/* Description */}
            <div className="mt-6">
              <h1 className="text-xl font-medium mb-3">Description</h1>
              <p className="text-gray-500">{car.description}</p>
            </div>

            {/* Route planner: NEW PlaceAutocompleteElement */}
            <div className="mt-6">
              <h1 className="text-xl font-medium mb-3">Plan your route</h1>
              {!googleApiKey ? (
                <p className="text-sm text-gray-500">
                  Provide a Google Maps API key in the .env
                  (VITE_GOOGLE_MAPS_KEY) to enable the route planner.
                </p>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row gap-3">
                    {/* ===== CHANGED PART ===== */}
                    <gmp-place-autocomplete
                      ref={originInputRef}
                      placeholder="Starting point"
                      class="flex-1 border border-borderColor px-3 py-2 rounded-md custom-gmp-input"
                    ></gmp-place-autocomplete>
                    <gmp-place-autocomplete
                      ref={destInputRef}
                      placeholder="Destination"
                      class="flex-1 border border-borderColor px-3 py-2 rounded-md custom-gmp-input"
                    ></gmp-place-autocomplete>
                    {/* ======================= */}
                  </div>
                  <div className="flex items-start gap-3">
                    <div
                      ref={mapRef}
                      style={{ height: 320, width: "100%" }}
                      className="rounded-md overflow-hidden"
                    />
                    <div className="ml-3 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          try {
                            // read selected places into the refs
                            window._car_rental_readPlaces &&
                              window._car_rental_readPlaces();
                            // trigger the directions calculation and rendering
                            window._car_rental_showRoute &&
                              window._car_rental_showRoute();
                          } catch (e) {
                            console.error(e);
                          }
                        }}
                        className="px-3 py-2 bg-blue-600 text-white rounded-md"
                      >
                        Show Route
                      </button>

                      <div className="text-sm text-gray-600">
                        {routeInfo ? (
                          <>
                            <div>Distance: {routeInfo.distance}</div>
                            <div>ETA: {routeInfo.duration}</div>
                          </>
                        ) : (
                          <div className="text-xs">No route selected</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Features */}
            <div>
              <h1 className="text-xl font-medium mb-3">Features</h1>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  "360 Camera",
                  "Bluetooth",
                  "GPS",
                  "Heated Seats",
                  "Rear View Mirror",
                ].map((item) => (
                  <li key={item} className="flex items-center text-gray-500">
                    <img
                      src={assets.check_icon}
                      className="h-4 mr-2"
                      alt="check"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </motion.div>

        {/* Right: Booking Card */}
        <motion.form
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          onSubmit={handleSubmit}
          className="shadow-lg h-max sticky top-20 rounded-xl p-6 space-y-6 text-gray-500"
        >
          <p className="flex items-center justify-between text-2xl text-gray-800 font-semibold">
            {formatCurrency(currency, car.pricePerDay)}
            <span className="text-base text-gray-400 font-normal">per day</span>
          </p>

          <hr className="border-borderColor my-6" />

          <div className="flex flex-col gap-2">
            <label htmlFor="pickup-date">Pickup Date</label>
            <input
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              type="date"
              id="pickup-date"
              className="border border-borderColor px-3 py-2 rounded-lg"
              required
              min={new Date().toISOString().split("T")[0]}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="return-date">Return Date</label>
            <input
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              type="date"
              id="return-date"
              className="border border-borderColor px-3 py-2 rounded-lg"
              required
              min={pickupDate || new Date().toISOString().split("T")[0]}
            />
          </div>

          <button className="w-full bg-primary hover:bg-primary-dull transition-all py-3 font-medium text-white rounded-xl cursor-pointer">
            Book Now
          </button>

          <p className="text-center text-sm">
            No credit card required to reserve
          </p>
        </motion.form>
      </div>
    </div>
  );
};

export default CarDetails;
