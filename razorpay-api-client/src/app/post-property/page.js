// src/app/search/page.jsx
"use client";
import PropertiesMap from "@/components/PropertiesMap";

const sample = [
  { id: "p1", title: "3BHK in Hauz Khas", price: 9500000, lat: 28.549, lng: 77.201, thumbnail: "https://placehold.co/320x180", url: "/properties/p1" },
  { id: "p2", title: "2BHK in Noida Sec 62", price: 6500000, lat: 28.620, lng: 77.370, thumbnail: "https://placehold.co/320x180", url: "/properties/p2" },
  { id: "p3", title: "Villa in Gurgaon", price: 18500000, lat: 28.459, lng: 77.026, thumbnail: "https://placehold.co/320x180", url: "/properties/p3" },
];

export default function SearchPage() {

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-4">
      {/* List */}
      <div className="space-y-3">
        {sample.map((p) => (
          <div
            key={p.id}
            // onMouseEnter={() => setActiveId(p.id)}
            // onMouseLeave={() => setActiveId(null)}
            // onClick={() => setActiveId(p.id)}
            className={`border rounded p-3 cursor-pointer`}
          >
            <div className="font-semibold">{p.title}</div>
            <div className="text-sm">₹ {Number(p.price).toLocaleString("en-IN")}</div>
          </div>
        ))}
      </div>

      {/* Map */}
      <PropertiesMap properties={sample} />
    </div>
  );
}
