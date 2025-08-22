import {
  GoogleMap,
  Marker,
  InfoWindow,
  useLoadScript,
} from "@react-google-maps/api";
import { useState } from "react";

const libraries = ["places"];

export default function PropertiesMap({ properties }) {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
    libraries,
  });

  const [selectedProperty, setSelectedProperty] = useState(null);

  if (!isLoaded) return <p>Loading…</p>;

  console.log("selected property", selectedProperty);

  return (
    <GoogleMap
      mapContainerStyle={{ width: "100%", height: "400px" }}
      center={{ lat: 28.6139, lng: 77.209 }} // Example center
      zoom={12}
      onClick={() => setSelectedProperty(null)} // close InfoWindow if user clicks map
    >
      {properties.map((property) => (
        <Marker
          key={property.id}
          position={{ lat: property.lat, lng: property.lng }}
          onClick={() => {
            if (selectedProperty?.id !== property.id) {
              setSelectedProperty(property);
              console.log("selected property 2", selectedProperty);
            }
          }}
        />
      ))}

      {selectedProperty && (
        <InfoWindow
          position={{ lat: selectedProperty.lat, lng: selectedProperty.lng }}
          onCloseClick={() => setSelectedProperty(null)}
          options={{
            pixelOffset: new window.google.maps.Size(0, -40), // shift up by 40px
          }}
        >
          <div className="p-2 space-y-1">
            <h3 className="font-bold text-black text-sm p-0 m-0 inline-block">{selectedProperty.title}</h3>
            <p className="text-xs text-black" >₹{selectedProperty.price}</p>
            {selectedProperty.thumbnail && (
              <img
                src={selectedProperty.thumbnail}
                alt={selectedProperty.title}
                className="w-full h-24 object-cover rounded"
              />
            )}
            {selectedProperty.url && (
              <a
                className="text-blue-600 underline text-xs"
                href={selectedProperty.url}
              >
                View details
              </a>
            )}
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}
