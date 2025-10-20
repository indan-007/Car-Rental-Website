let loadGoogleMapsPromise = null;

export const loadGoogleMapsScript = () => {
  if (loadGoogleMapsPromise) {
    return loadGoogleMapsPromise;
  }

  loadGoogleMapsPromise = new Promise((resolve, reject) => {
    // Check if Google Maps is already loaded
    if (window.google && window.google.maps) {
      resolve(window.google);
      return;
    }

    // Create script element
    const script = document.createElement("script");
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_KEY;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;

    // Setup handlers
    script.addEventListener("load", () => {
      if (window.google && window.google.maps) {
        resolve(window.google);
      } else {
        reject(new Error("Google Maps SDK failed to load"));
      }
    });

    script.addEventListener("error", (e) => {
      const errorMessage = !apiKey
        ? "Google Maps API key is missing. Please check your environment variables."
        : "Failed to load Google Maps. Please check your API key and internet connection.";
      reject(new Error(errorMessage));
    });

    // Add script to document
    document.head.appendChild(script);
  });

  return loadGoogleMapsPromise;
};
