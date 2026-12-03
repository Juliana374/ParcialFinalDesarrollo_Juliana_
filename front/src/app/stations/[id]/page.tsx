"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import axios from "axios";
import { BikeType } from "@/app/page";

interface StationDetail {
  id: string;
  name: string;
  x: number; // map position, 0-100 (percentage from the left)
  y: number; // map position, 0-100 (percentage from the top)
  capacity: number; // total docks
  availableBikes: number;
  bikes: {
    id: string;
    type: BikeType;
    battery: number | null; // 0-100, only for ELECTRIC bikes
  }[];
}

interface CreateRentDto {
  bikeId: string;
}

export default function ScreeningSeatsPage() {
  const { id } = useParams<{ id: string }>();
  const [name, setName] = useState<string>("");

  const [availableBikes, setAvailableBikes] = useState<number>(0);
  const [availableDocks, setAvailableDocks] = useState<number>(0);
  const [bikes, setBikes] = useState<
    {
      id: string;
      type: BikeType;
      battery: number | null; // 0-100, only for ELECTRIC bikes
    }[]
  >([]);

  useEffect(() => {
    axios
      .get<StationDetail>(`http://localhost:3001/stations/${id}`)
      .then((e) => {
        const data = e.data;
        console.log(data);
        setAvailableBikes(data.availableBikes);
        setName(data.name);
        setAvailableDocks(data.capacity - data.availableBikes);
        setBikes(data.bikes);
      });
  }, [id, availableDocks, availableBikes]);

  const rentHandler = (bikeId: string) => {
    axios
      .post(
        `http://localhost:3001/rentals`,
        {
          bikeId,
        },
        { validateStatus: () => true },
      )
      .then((e) => {
        const data = e.data;
        if (e.status !== 201) {
          return alert(data.message);
        }
        setAvailableBikes(availableBikes - 1);
        setAvailableDocks(availableDocks + 1);
        setBikes(bikes.filter((b) => b.id !== bikeId));
        alert("Bike rented successfully");
      });
  };

  return (
    <main className="mx-auto max-w-3xl p-4 sm:p-6">
      <Link
        href={`/`}
        className="text-sm font-bold text-[#1A77A3] hover:underline"
      >
        ← Back to map
      </Link>

      <h1 className="mt-4 mb-4 text-3xl font-bold text-[#1A77A3]">{name}</h1>

      {/* Station numbers */}
      <div className="mb-6 flex flex-wrap gap-3 text-sm">
        <span className="rounded-full bg-[#95D1DC] px-4 py-1 font-bold text-gray-800">
          Available bikes: {availableBikes}
        </span>
        <span className="rounded-full bg-[#95D1DC] px-4 py-1 font-bold text-gray-800">
          Free docks: {availableDocks}
        </span>
        {/* Shown only when there are no free docks */}
        {availableDocks === 0 && (
          <span className="rounded-full bg-[#FF6845] px-4 py-1 font-bold text-white">
            Station full
          </span>
        )}
      </div>

      <h2 className="mb-3 text-xl font-bold text-gray-800">Docked bikes</h2>

      <div className="space-y-3">
        {bikes.map((b) => {
          return (
            <div
              key={b.id}
              className="flex items-center justify-between rounded-xl border-2 border-[#95D1DC] bg-[#E7F0EA] p-4"
            >
              <div>
                <h3 className="text-lg font-bold text-gray-800">Bike {b.id}</h3>
                <p className="text-sm text-gray-600">Type: {b.type}</p>
                {b.type === "ELECTRIC" ? (
                  <p className="mt-1 inline-block rounded-full bg-[#FFE270] px-3 py-0.5 text-sm font-bold text-gray-800">
                    Battery: {b.battery}%
                  </p>
                ) : (
                  <></>
                )}
              </div>
              <button
                className="rounded-lg bg-[#1A77A3] px-4 py-2 font-bold text-white transition hover:bg-[#15617f] disabled:bg-gray-300"
                onClick={() => rentHandler(b.id)}
              >
                Rent Bike
              </button>
            </div>
          );
        })}
      </div>
    </main>
  );
}