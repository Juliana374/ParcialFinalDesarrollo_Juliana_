"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";

interface Bicicleta {
  id: string;
  title: string;
  description: string;
  duration: number;
  genre: string;
}

export default function Bicicleta() {
  const [bicicleta, setbicicleta] = useState<bicicleta[]>([]);

  useEffect(() => {
    axios.get<bicicleta[]>("http://localhost:3001/bicicletas").then((res) => {
      setbicicleta(res.data);
    });
  }, []);

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-4">bicicletas</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {movies.map((bicicleta) => (
          <Link
            key={bicicleta.id}
            href={`/movies/${bicicleta.id}`}
            className="border p-4 block"
          >
            <h2 className="text-lg font-bold">{bicicleta.title}</h2>
            <p>Duration: {bicicleta.duration} min</p>
            <p>Genre: {bicicleta.genre}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
