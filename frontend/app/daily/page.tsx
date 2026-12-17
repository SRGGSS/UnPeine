"use client"

import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import ProductCard, { ProductData } from "../components/ProductCard";
import ScoreDisplay from "../components/ScoreDisplay";
import DailySummary, { RankingEntry } from "../components/DailySummary";
import NameSelector from "../components/NameSelector";
import SuggestionsComoponent from "../components/SuggestionsComponent";

export type DailyProductResponse = {
  productos: ProductData[];
};

export type LeaderboardEntryRankedResponse = {
  id: number;
  position: number;
}

export type LeaderboardEntry = {
  score: number;
  durationSeconds: number;
  name: string;
};

export type UpdateNameRequest = {
  id: number;
  name: string;
}

function scoreColor(points: number) {
  const t = Math.max(0, Math.min(1, points / 500));
  const hue = t * 142;                    // 0 = rojo, 142 = verde
  return `hsl(${hue} 65% 45%)`;           // tonos apagados, no RGB puro
}

function todaysDate(): string
{
  return new Intl.DateTimeFormat('en-CA', {
                timeZone: "Europe/Madrid",  //Madrid para que sea coherente con DateProvider
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
              }).format(new Date());
}

function getSecondsOfDay(): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const get = (type: string) => Number(parts.find(p => p.type === type)?.value ?? 0);

  return (get("hour") * 3600 + get("minute")* 60 + get("second"));
}


export type GuessData = {
  correctPrice: number;
  guessedPrice: number;
  puntuation: number;
};

export type GuessLocalSave = {
  fecha: string;
  guessedProducts: GuessData[];
  secondStarted: number;
  duration: number | null;
  entryID: number | null;
}


export type ScoreDistribution = {
  rangos: number[];
}

const STORAGE_KEY = 'daily_result';

export default function Home() {
  const [TodaysProducts, setTodaysProducts] = useState<DailyProductResponse | null>(null);
  const [Distribution, setDistribution] = useState<number[] | null>(null);
  const [LeaderboardRanked, setLeaderboardRanked] = useState<RankingEntry[] | null>(null);
  const [TodaysStep, setTodaysStep] = useState(0);
  const [Product, setProduct] = useState<ProductData | null>(null);
  const [TodaysGuesses, setTodaysGuesses] = useState<number[]>([-1,-1,-1,-1,-1])
  const [Score, setScore] = useState(0);
  const [MaxScore, setMaxScore] = useState(0);

  const [localSave, setLocalSave] = useState<GuessLocalSave | null>(null) //Guardado en localStorage

  const [rankingPosition, setRankingPosition] = useState(-1);    //Solo deja de ser null si se posiciona en el top 10

  const [nameSet, setNameSet] = useState<boolean>(true);    //Si el nomobre del top 10 ya está elegido


  const acabado = TodaysStep>5;
  const [partidaProcesada, setPartidaProcesada] = useState(true); //Independiente de acabado, para que no se muestre el ranking antes de procesar tu puntuacion
  
  const API = process.env.NEXT_PUBLIC_API_URL;

  async function loadProducts() {
    const res = await fetch(`${API}/daily/round`);
    const data: DailyProductResponse = await res.json();   // JSON a objeto
    setTodaysProducts(data);
    
    const itemGuardado = window.localStorage.getItem(STORAGE_KEY);
    if (itemGuardado) {
        const enJSON = JSON.parse(itemGuardado) as GuessLocalSave;  //poner try/catch

        const hoy = todaysDate();

        if (enJSON != null && enJSON.fecha == hoy) {
          setMaxScore(enJSON.guessedProducts.length * 500);

          var score = 0;

          const newTodaysGuesses = TodaysGuesses.map((value, i) => {
            if (i < enJSON.guessedProducts.length) {
              score += enJSON.guessedProducts[i].puntuation;
              return enJSON.guessedProducts[i].puntuation;
            }

            return value;
          });

          setTodaysGuesses(newTodaysGuesses);
          setScore(score);

        
        const step = enJSON.guessedProducts.length;  //El siguiente guardado
        showNextProduct(data.productos, step);
        } else {
            showNextProduct(data.productos, 0);
        }

        setLocalSave(enJSON);
    }
    else {
        showNextProduct(data.productos, 0);
    }

  }

  async function loadDistribution() {
    const res = await fetch(`${API}/daily/distribution`);
    const data: ScoreDistribution = await res.json();   // JSON a objeto
    setDistribution(data.rangos);
  }

  async function loadRanking() {
    const res = await fetch(`${API}/daily/ranking`);
    const data: RankingEntry[] = await res.json();   // JSON a objeto
    setLeaderboardRanked(data);
  }

async function saveScore(score: number, duration:number): Promise<void> {
  const LeaderboardEntry : LeaderboardEntry = {
    score: score,
    durationSeconds: duration,
    name: "Anónimo"  //Nombre hasta que se confirma que rankeas, sistema de pedir nombre más adelante
  };
  await fetch(`${API}/daily/score`, { //Guardar en localStorage del navegador
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({score}),
  });

  const res = await fetch(`${API}/daily/rankme`, {  //Guardar en base de datos
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(LeaderboardEntry),
  });

  const data: LeaderboardEntryRankedResponse = await res.json();

  if(data.position<=10)  //Entra en top 10
  {
    setRankingPosition(data.position);
    setLocalSave(prev => {  //Para asegurar que llame al useEffect, push no funcionaba
                if (prev === null) return prev;

                return {
                  ...prev,
                  entryID: data.id,
                };
              });
    setNameSet(false)
  }
  setPartidaProcesada(true);
}

async function updateWithName(name:string) {

  if(localSave?.entryID == null) return;  //por si es nulo, no debería darse el caso

  const UpdateNameRequest: UpdateNameRequest = {
    id: localSave?.entryID,
    name: name
  }
  await fetch(`${API}/daily/updatename`, {  //Se actualiza el nombre, sabiendo ahora que estás en ranking
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(UpdateNameRequest),
  });


}


  async function showNextProduct(productos: ProductData[], step: number) {
    setProduct(productos[step]!!);
    console.log("jaja");
    if(step>4)
    {
      if(!nameSet)
      {
        setPartidaProcesada(false);
      }
      loadDistribution();
      loadRanking();
    }

    setTodaysStep(step+1);
  }

  function getTimeDifference(): number {
  const segundos = getSecondsOfDay();
  const fecha = todaysDate();
  if(localSave==null) return 86400;

  if(fecha !== localSave.fecha || segundos < localSave.secondStarted!!) //Ha pasado un dia
  {
    return (segundos + (86400-localSave.secondStarted!!))
  }
  else  //Es hoy, más tarde
  {
    return (segundos-localSave.secondStarted!!)
  }
}


  useEffect(() => {
  loadProducts();  //Carga de los productos de hoy
  }, []);


  useEffect(() => { //Guardado de localStorage
    try {
      if(localSave!=null)
      {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(localSave));
      }
    } catch (error) {
      console.error("Error guardando en localStorage", error);
    }
  }, [localSave]);

  return (
    <div className="flex flex-col flex-1 items-center justify-start pt-20 pb-24 md:justify-center xl:pt-0 md:pt-14 md:pb-0 bg-white font-sans">
            <Navbar />
            <SuggestionsComoponent/>
    
            <div className="relative flex flex-col items-center justify-center md:flex-row">

              {acabado && partidaProcesada && (nameSet ? 
              ( //Summary
                TodaysProducts && localSave && LeaderboardRanked && nameSet && (
                <DailySummary
                  products={TodaysProducts.productos}
                  guesses={localSave.guessedProducts}
                  distribution={Distribution}   // los 10 números de /api/daily/distribution, o null mientras carga
                  date={localSave.fecha}
                  ranking={LeaderboardRanked}
                  entryID={localSave.entryID}
                />
              )
            )
            :
            ( //Seleccion de nombre (estás en top 10)
              <NameSelector
              position={rankingPosition}
              onSelect={async (name) => 
                {
                  await updateWithName(name);
                  await loadRanking();  //Para que se actualize el nombre antes de mostrar el summary
                  setNameSet(true);
                }}/>
            ))
            }
            {!acabado &&( <ProductCard
        product={Product}
        onGuessed={(data) => {

            //Actualizado localSave

            const hoy = todaysDate();

            const duracion = TodaysStep === 5 ? getTimeDifference() : null;

              const newGessData : GuessData = {
                correctPrice: data.correctPrice,
                guessedPrice: data.guessedPrice,
                puntuation: data.puntuation
              }

            if(localSave==null || localSave.fecha!=hoy) //No existe o es anterior a hoy
            {
              
              console.log("reescrito");

              
              
              const newlocalSave : GuessLocalSave = {
                fecha: hoy,
                guessedProducts: [newGessData],
                secondStarted: getSecondsOfDay(),
                duration: duracion,
                entryID: null,
              }
              setLocalSave(newlocalSave)
            }
            else
            {
              console.log("pusheado");
              setLocalSave(prev => {  //Para asegurar que llame al useEffect, push no funcionaba
                if (prev === null) return prev;

                return {
                  ...prev,
                  guessedProducts: [...prev.guessedProducts, newGessData],
                };
              });
            }

            setMaxScore(MaxScore + 500);
            setScore(Score + data.puntuation);
            setTodaysGuesses(prev =>
                prev.map((value, i) => i === (TodaysStep-1) ? data.puntuation : value)
            );

            if(TodaysStep==5 && duracion != null) //Guardar score
            {
              saveScore(Score + data.puntuation, duracion);
            }

            setTimeout(() =>
            {
                showNextProduct(TodaysProducts!!.productos, TodaysStep);
            },
            2000);
              }}
            />
            )}
            {!acabado && 
        (
          
      <div className="flex flex-row absolute top-full mt-4 w-56 gap-2"> {/* Señalan puntuación de cada producto */}
        {[...Array(5)].map((_, i) => {
          const points = TodaysGuesses[i];
          const done = points > -1;
          const current = !done && TodaysGuesses.findIndex((g) => g < 0) === i; //activo
          const pct = Math.max(0, Math.min(100, (points / 500) * 100));

          return (
            <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
              <span
                className={[
                  "h-4 tabular-nums transition-colors duration-300 text-xs",
                  done && "score-bump  font-black text-black",
                  current && "font-bold text-neutral-900",
                  !done && !current && "font-semibold text-neutral-300",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {done ? points : ""}
              </span>

              
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
                {(done || current) && (
                  <div
                    className={`h-full rounded-full transition-[width,background-color]`}
                    style={{ width: current ? '50%': `${pct}%`, backgroundColor: current ? "darkgrey" : scoreColor(points)}}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>)}
      {MaxScore>0 && !acabado && 
        (
          <div className="order-last mt-4 md:order-none md:mt-0 md:absolute md:left-full md:top-2 md:ml-8">
            <ScoreDisplay score={Score} maxScore={MaxScore}/>
          </div>
        )
      }
    </div>
    </div>
  );
}