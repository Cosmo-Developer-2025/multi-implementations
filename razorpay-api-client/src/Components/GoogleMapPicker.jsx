// src/components/GoogleMapPicker.jsx
"use client";

import {
  GoogleMap,
  Marker,
  useLoadScript,
  Autocomplete,
} from "@react-google-maps/api";
import { useState, useCallback } from "react";

const libraries = ["places"];
const containerStyle = { width: "100%", height: "400px" };
const defaultCenter = { lat: 28.6139, lng: 77.209 }; // Delhi

export default function GoogleMapPicker({ onLocationSelect }) {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
    libraries,
  });

  const [map, setMap] = useState(null);
  const [autocomplete, setAutocomplete] = useState(null);
  const [marker, setMarker] = useState(defaultCenter);
  const [query, setQuery] = useState("");

  const [locationData, setLocationData] = useState({
    address: "",
    city: "",
    locality: "",
    pincode: "",
    lat: defaultCenter.lat,
    lng: defaultCenter.lng,
  });

  // Extract city/locality/pincode (India-friendly fallbacks)
  const extractAddressComponents = (placeLike) => {
    let city = "";
    let locality = "";
    let pincode = "";
    const comps = placeLike?.address_components || [];

    comps.forEach((c) => {
      const types = c.types || [];
      if (types.includes("postal_code")) pincode = c.long_name;
      if (types.includes("locality")) locality = c.long_name; // primary locality (often city in some countries)
      if (types.includes("sublocality") || types.includes("sublocality_level_1")) {
        // Better “area/locality” inside a city (common in India)
        if (!locality) locality = c.long_name;
      }
      // In India, district/city often comes as admin_level_2. Sometimes city is admin_level_3 or locality.
      if (
        types.includes("administrative_area_level_2") ||
        types.includes("administrative_area_level_3")
      ) {
        if (!city) city = c.long_name;
      }
      // As final fallback for city
      if (types.includes("administrative_area_level_1") && !city && locality) {
        city = locality;
      }
    });

    return { city, locality, pincode };
  };

  // Centralize state updates + notify parent
  const publish = useCallback(
    (data) => {
      setLocationData(data);
      setMarker({ lat: data.lat, lng: data.lng });
      if (map) map.panTo({ lat: data.lat, lng: data.lng });
      if (onLocationSelect) onLocationSelect(data);
      if (!query || query !== data.address) setQuery(data.address || "");
    },
    [map, onLocationSelect, query]
  );

  // Reverse geocode lat/lng -> address + components
  const reverseGeocode = useCallback((lat, lng) => {
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
      if (status === "OK" && results?.[0]) {
        const { formatted_address, address_components } = results[0];
        const { city, locality, pincode } = extractAddressComponents({
          address_components,
        });
        publish({ address: formatted_address, city, locality, pincode, lat, lng });
      }
    });
  }, [publish]);

  // Forward geocode a free-typed address string
  const geocodeAddress = useCallback((text) => {
    if (!text?.trim()) return;
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ address: text.trim() }, (results, status) => {
      if (status === "OK" && results?.[0]) {
        const { geometry, formatted_address, address_components } = results[0];
        const lat = geometry.location.lat();
        const lng = geometry.location.lng();
        const { city, locality, pincode } = extractAddressComponents({
          address_components,
        });
        publish({ address: formatted_address, city, locality, pincode, lat, lng });
      }
    });
  }, [publish]);

  // Autocomplete confirmed selection
  const onPlaceChanged = () => {
    if (!autocomplete) return;
    const place = autocomplete.getPlace();
    if (!place?.geometry) return;
    const lat = place.geometry.location.lat();
    const lng = place.geometry.location.lng();
    const { city, locality, pincode } = extractAddressComponents(place);
    publish({
      address: place.formatted_address || query,
      city,
      locality,
      pincode,
      lat,
      lng,
    });
  };

  // Use My Location
  const handleUseMyLocation = () => {
    if (!navigator.geolocation) return alert("Geolocation not supported.");
    navigator.geolocation.getCurrentPosition(
      (pos) => reverseGeocode(pos.coords.latitude, pos.coords.longitude),
      () => alert("Unable to retrieve your location.")
    );
  };

  if (!isLoaded) return <p>Loading…</p>;

  return (
    <div className="space-y-2">
      {/* Search input with Autocomplete */}
      <Autocomplete onLoad={setAutocomplete} onPlaceChanged={onPlaceChanged}>
        <input
          type="text"
          placeholder="Search location"
          className="border p-2 rounded w-full"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") geocodeAddress(query);
          }}
          onBlur={() => geocodeAddress(query)}
        />
      </Autocomplete>

      <button
        type="button"
        onClick={handleUseMyLocation}
        className="bg-blue-600 text-white px-3 py-2 rounded hover:bg-blue-700"
      >
        📍 Use My Location
      </button>

      <GoogleMap
        mapContainerStyle={containerStyle}
        center={marker}
        zoom={14}
        onLoad={setMap}
        onClick={(e) => reverseGeocode(e.latLng.lat(), e.latLng.lng())}
      >
        <Marker
          position={marker}
          draggable
          onDragEnd={(e) => reverseGeocode(e.latLng.lat(), e.latLng.lng())}
        />
      </GoogleMap>

      {/* Debug / preview */}
      <div className="mt-2 p-2 border text-black rounded bg-gray-50">
        <p><b>Address:</b> {locationData.address}</p>
        <p><b>City:</b> {locationData.city}</p>
        <p><b>Locality:</b> {locationData.locality}</p>
        <p><b>Pincode:</b> {locationData.pincode}</p>
        <p><b>Lat:</b> {locationData.lat}</p>
        <p><b>Lng:</b> {locationData.lng}</p>
      </div>
    </div>
  );
}
