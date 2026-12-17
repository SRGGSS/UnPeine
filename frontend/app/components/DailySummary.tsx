"use client"

import { ReactNode, useEffect, useState } from "react";

import { Rubik } from "next/font/google";
import { ProductData } from "./ProductCard";

const rubik = Rubik({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const RANGE_SIZE = 250;      // Tamaño de rangos de la distribución

export type SummaryGuess = {
  correctPrice: number;
  puntuation: number;
  guessedPrice: number;
};

export type RankingEntry = {
  score: number;
  durationSeconds: number;
  name: string;
  id: number;
};

type Props = {
  products: ProductData[];
  guesses: SummaryGuess[];
  distribution: number[] | null;   //null mientras carga
  date: string;
  ranking: RankingEntry[];
  entryID: number | null;
};

//funciónes reutilizadas/adaptadas
function scoreColor(points: number, whitened: boolean) 
{
  const t = Math.max(0, Math.min(1, points / 500));
  const hue = t * 142;
  return `hsl(${hue} 65% ${whitened? '75%' : '45%' })`;
}
function AmountFormat(Amount: number): string
{
  if (isNaN(Amount) || Amount<=0) return "-";
  return Amount.toFixed(2).replace(".", ",") + " €";
}
function secondsUntilMidnight(): number { //de page.tsx
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const get = (type: string) => Number(parts.find(p => p.type === type)?.value ?? 0);

  return 86400 - (get("hour") * 3600 + get("minute") * 60 + get("second"));
}


function formatTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map(n => String(n).padStart(2, "0")).join(":");
}

export default function DailySummary({ products, guesses, distribution, date, ranking, entryID }: Props) {
  const [secondsLeft, setSecondsLeft] = useState(secondsUntilMidnight());
  

  useEffect(() => { //Bucle actualización cuenta atrás

    const interval = setInterval
    (
      () => setSecondsLeft(secondsUntilMidnight())
      , 1000
    );


    return () => clearInterval(interval);
  }, []);


  useEffect(() => {

    if(distribution==null) return;

    calculateStats()

  }, [distribution]);


  async function calculateStats()
  {

    const total = guesses.reduce(
      (sum, { puntuation }) => sum + puntuation,
      0 
    );

      const players = distribution ? distribution.reduce((a, b) => a + b, 0) : 0;

      const MyRange = Math.min(Math.floor(total / RANGE_SIZE), 9);

      const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/daily/betterthan?puntuacion=${total}`,
          {
            method: "GET",
          }
        );
      const betterThan: number = await res.json();
      console.log(betterThan);
      const Percentil = Math.floor((betterThan/players) * 100);

    setPlayer(players);
    setPoints(total);
    setMyRange(MyRange);
    setPercentil(Percentil);
  }


  

  

  const [players, setPlayer] = useState(0);
  const [points, setPoints] = useState(0);
  const [myRange, setMyRange] = useState(0);
  const [percentil, setPercentil] = useState(0);

  const maxCount = distribution ? Math.max(...distribution) : 0;

  

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3 items-center">

      <div style={{ backgroundColor: "black", padding: 16, borderRadius: 20 }} className="w-[calc(100vw-2rem)] order-2 xl:order-none xl:w-102 space-y-6 text-white">
        <p className={`${rubik.className} mt-1 tabular-nums text-xl font-bold text-center`}>Mejores puntuaciones</p>

        { ranking!=null && (ranking.length === 0 ? (
          
              <p className="py-6 text-center text-sm text-neutral-500">
                Aún no hay nadie en el ranking.
                <br />
                ¡Puedes ser el primero!
              </p>
            ) : (
                  <ol className="space-y-1.5">
                    {ranking.map((entry, i) => {
                      return (
                        <li key={i} style={{ border: entry.id === entryID ? "2px solid 	#ebfc58" : "none" }} className={`flex items-center gap-3 rounded-lg bg-neutral-900 px-3 py-2`}>
                          <span
                            className="w-5 text-center text-sm font-black tabular-nums"
                            style={{ color: "#D0D0D0" }}
                          >
                            {i + 1}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-sm font-semibold" title={entry.name}>
                            {entry.name}
                          </span>
                          <span className="w-11 text-right text-sm font-black tabular-nums">
                            {entry.score}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
        ))}
      </div>


      <div style={{ backgroundColor: "black", padding: 16, borderRadius: 20 }} className="w-[calc(100vw-2rem)] xl:w-102 order-1 xl:order-none space-y-6 text-white">
        <div className="text-center">

          <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400 space-x-6">
            <span>Reto diario</span>
            <span>{date}</span>
          </p>

          <p className={`${rubik.className} mt-1 tabular-nums`}>
            <span className="text-5xl font-black">{points}</span>
            <span className="text-2xl font-bold text-neutral-400"> / 2500</span>
          </p>
          
            <p className="mt-1 text-xs font-semibold uppercase text-neutral-400 tracking-widest">
            Mejor que el <span className="font-bold text-white">{percentil ?? "-"}%</span> de los jugadores
          </p>
        </div>

        
        <ol className="space-y-2">
          {guesses.map((g, i) => {
            const p = products[i];
            return (
              <li key={i} className="flex items-center gap-3 rounded-xl bg-neutral-900 p-2">
                
                <img src={p.image + "?fit=crop&h=300&w=300"} alt={p.name} className="h-10 w-10 shrink-0 rounded-lg bg-white object-contain" />
                
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold" title={p?.name}>{p?.name}</p>

                  <p className="text-xs text-neutral-400 tabular-nums">
                    Tú: <span className="text-neutral-300">{AmountFormat(g.guessedPrice)}</span> Real: <span className="text-neutral-200">{AmountFormat(g.correctPrice)}</span>
                    </p>

                </div>
                <span className="w-10 text-right text-sm font-black tabular-nums" style={{ color: scoreColor(g.puntuation, true) }}>
                  {g.puntuation}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="w-full flex items-center justify-between"> {/* Cuenta atrás para próximo dia*/}
          <div className="ml-auto text-right">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400">Siguiente reto</p>
            <p className="font-bold tabular-nums">{formatTime(secondsLeft)}</p>
          </div>
        </div>
      </div>

      <div style={{ backgroundColor: "black", padding: 16, borderRadius: 20 }} className="w-[calc(100vw-2rem)] xl:w-102 order-3 xl:order-none space-y-6 text-white">
        <div>
            <p className={`${rubik.className} mt-1 tabular-nums text-xl font-bold text-center`}>Distribución de puntuaciones</p>
            <h1  className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
             {players} jugadores
            </h1>
            {distribution ? (
              <>
                <div className="flex h-32 items-end gap-1">
                  {distribution.map((count, i) => (
                    <div
                      key={i}
                      title={`${i * RANGE_SIZE}–${(i + 1) * RANGE_SIZE}: ${count}`} //Se ve la cuenta exacta al hacer hover
                      className="flex-1 rounded-t transition-[height] duration-700 ease-out"
                      style={{height: `${Math.max(5, (count/Math.max(maxCount,1)) * 100)}%`, backgroundColor: i === myRange ? scoreColor(points/guesses.length, false) : "#404040"}}
                    />
                  ))}
                </div>
                <div className="mt-1 flex justify-between text-[12px] text-neutral-500 tabular-nums">
                  <span>0</span> <span>2500</span>
                </div>
              </>
            ) : (
              <div className="h-32 animate-pulse rounded bg-neutral-900" />
            )}
          </div>
      </div>
    </div>

    
  );
}