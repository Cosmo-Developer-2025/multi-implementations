"use client";

import { useState } from "react";
import GoogleMapPicker from "@/Components/GoogleMapPicker";

export default function Home() {

  const [location, setLocation] = useState(null);

  const handleLocationSelect = (loc) => {
    console.log("Selected Loaction:", loc);
    setLocation(loc);
    // Here you can call your backend API to save location
  };

  return (
    <main className="p-6">
      <h1 className="text-xl font-bold mb-4">Real estate location picker</h1>
      <GoogleMapPicker onLocationSelect={handleLocationSelect} />

      {
        location && (
          <div className="mt-4 p-3 bg-green-100 text-black rounded">
            <h2 className="font-semibold">Saved Location</h2>
            <p>
              📍{location.lat}, {location.lng}
            </p>
            <p>🏠 {location.address || "Address not provided"}</p>
          </div>
        )
      }
    </main>
  );
}
