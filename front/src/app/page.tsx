"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";

export type BikeType = "CLASSIC" | "ELECTRIC";

export interface Station {
  id: string;
  name: string;
  x: number; // map position, 0-100 (percentage from the left)
  y: number; // map position, 0-100 (percentage from the top)
  capacity: number; // total docks
  availableBikes: number;
}

export interface Bike {
  id: string;
  type: BikeType;
  battery: number | null; // 0-100, only for ELECTRIC bikes
  stationId: string | null; // null while the bike is being rented
}

export interface Rental {
  id: string;
  bikeId: string;
  stationId: string; // station where the bike was taken
  startedAt: string; // ISO date
}

// The pin color depends on the percentage of available bikes
function getPinColor(available: number, capacity: number) {
  if (available === 0) return "bg-gray-400";
  const percentage = (available / capacity) * 100;
  if (percentage < 20) return "bg-red-500";
  if (percentage < 50) return "bg-amber-500";
  return "bg-green-500";
}

export default function Bicicleta() {
  const [stations, setStations] = useState<Station[]>([]);

  useEffect(() => {
    axios.get<Station[]>("http://localhost:3001/stations").then((res) => {
      setStations(res.data);
    });
  }, []);

  return (
    <main className="mx-auto max-w-4xl p-4 sm:p-6">
      <h1 className="mb-1 text-3xl font-bold text-[#1A77A3]">City Bikes</h1>
      <p className="mb-4 text-gray-500">
        Click a pin to see the bikes at that station
      </p>

      {/* The map: a relative box. The pins are absolute inside it */}
      <div
        className="relative aspect-square w-full overflow-hidden rounded-2xl border-4 border-[#95D1DC] bg-[#E7F0EA] shadow-lg sm:aspect-[4/3]"
        // White lines every 90px: they look like city streets
        style={{
          backgroundImage:
            "linear-gradient(white 8px, transparent 8px), linear-gradient(90deg, white 8px, transparent 8px)",
          backgroundSize: "90px 90px",
        }}
      >
        {/* Decoration: a lake and a park */}
        <div className="pointer-events-none absolute left-[8%] top-[10%] h-[18%] w-[22%] rounded-full bg-[#95D1DC]" />
        <div className="pointer-events-none absolute bottom-[8%] right-[8%] h-[22%] w-[25%] rounded-3xl bg-green-200" />

        {stations.map((station) => (
          <Link
            key={station.id}
            href={`/stations/${station.id}`}
            // x and y are percentages, so they place the pin inside the map
            style={{ left: `${station.x}%`, top: `${station.y}%` }}
            className="group absolute flex -translate-x-1/2 -translate-y-full flex-col items-center"
          >
            {/* Station name */}
            <span className="mb-1 rounded bg-white px-2 py-0.5 text-[10px] font-bold text-gray-800 shadow sm:text-xs">
              {station.name}
            </span>

            {/* Pin shape: a rounded square with one sharp corner, rotated */}
            <span
              className={`flex h-10 w-10 -rotate-45 items-center justify-center rounded-full rounded-br-none border-2 border-white shadow-md transition group-hover:scale-110 ${getPinColor(
                station.availableBikes,
                station.capacity,
              )}`}
            >
              {/* Rotated back so the text is straight */}
              <span className="rotate-45 text-[10px] font-bold text-white">
                {station.availableBikes}/{station.capacity}
              </span>
            </span>
          </Link>
        ))}
      </div>

      {/* Legend: explains the colors */}
      <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-gray-400" /> No bikes
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-500" /> Less than 20%
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-amber-500" /> 20% to 49%
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-green-500" /> 50% or more
        </span>
      </div>
    </main>
  );
}