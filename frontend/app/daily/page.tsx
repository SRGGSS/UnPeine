"use client"

import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import ProductCard, { GuessResponse, ProductData } from "../components/ProductCard";
import ScoreDisplay from "../components/ScoreDisplay";
import DailySummary, { RankingEntry } from "../components/DailySummary";
import NameSelector from "../components/NameSelector";
import SuggestionsComoponent from "../components/SuggestionsComponent";

export type DailyProductResponse = {
  productos: ProductData[];
};

export type SavedScoreResponse = {
  correctPrice: number;
  score: number;
  position: number;
};

export type LeaderboardEntryRankedResponse = {
  id: number;
  position: number;
}

export type LeaderboardEntry = {
  score: number;
  name: string;
};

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


export type GuessData = { //Deleted duration
  correctPrice: number;
  guessedPrice: number;
  score: number;
};

export type DataResponse = {
  data: GuessData[];
  leaderboardEntryID: number;
}

export type GuessLocalSave = {
  uuid: string;
  fecha: string;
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
  const [guessesData, setGuessesData] = useState<DataResponse | null>(null)

  const [localSave, setLocalSave] = useState<GuessLocalSave | null>(null) //Guardado en localStorage

  const [rankingPosition, setRankingPosition] = useState(-1);    //Solo deja de ser null si se posiciona en el top 10

  const [nameSet, setNameSet] = useState<boolean>(true);    //Si el nomobre del top 10 ya está elegido


  const acabado = TodaysStep>5;
  
  const API = process.env.NEXT_PUBLIC_API_URL;

  async function loadData(uuid : string, retryable: boolean) : Promise<GuessData[]>{  //se agrega entrada retryable para evitar bucle
    const res = await fetch(`${API}/daily/getdata?uuid=${uuid}`);

    if(res.status == 404)
    {
      //uuid desactualizado, se saca uno nuevo y se reintenta
      if (retryable) {
        const freshUuid = await generateUuid();
        createLocalSave(freshUuid);
        return loadData(freshUuid, false);
      }

      throw new Error(`Error cargando datos diarios (${res.status})`);
    }
    else
    {
      if(!res.ok)
      {
        throw new Error(`Error cargando datos diarios (${res.status})`);
      }
    }

    const data: DataResponse = await res.json();

    setGuessesData(data);

    setMaxScore(data.data.length * 500);

    var score = data.data.reduce((a, b) => a + b.score , 0);

    const newTodaysGuesses = Array.from({ length: 5 }, (v, i) => (i < data.data.length ? data.data[i].score : -1))
    

    setTodaysGuesses(newTodaysGuesses);
    setScore(score);
    return data.data;
  }

    function createLocalSave(uuid: string){

      const newlocalSave : GuessLocalSave = {
                fecha: todaysDate(),
                uuid: uuid
              }
            setLocalSave(newlocalSave)
    
    }

  async function generateUuid(): Promise<string> {
    const res = await fetch(`${API}/daily/genuuid`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });

    if (!res.ok) {throw new Error(`Error generando UUID`);}
    return res.json();
  }


  async function loadProducts() {
    const res = await fetch(`${API}/daily/round`);
    const data: DailyProductResponse = await res.json();   // JSON a objeto
    setTodaysProducts(data);
    
    const itemGuardado = window.localStorage.getItem(STORAGE_KEY);
    
    if (itemGuardado) {
      try{
        const enJSON = JSON.parse(itemGuardado) as GuessLocalSave;

        const hoy = todaysDate();

        if (enJSON != null && enJSON.fecha == hoy) {

        setLocalSave(enJSON);

        const datos = await loadData(enJSON.uuid, true);

        
        const step = datos.length;  //El siguiente guardado
        showNextProduct(data.productos, step);

        return;
        }
      }
      catch(error)
      {
        console.error("Error en load data");
      }
    }
    
    const uuid = await generateUuid();
        
    showNextProduct(data.productos, 0);

    setGuessesData({ data: [], leaderboardEntryID: 0 });

    createLocalSave(uuid)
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


async function SendGuess(price:number) {

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/daily/score`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      guessedPrice: price,
      uuid: localSave?.uuid
    }),
  });

  const data: SavedScoreResponse = await res.json();   // JSON a objeto

  if(!res.ok)
  {
    return null
  }

  const guessResponse : GuessResponse = {
    correctPrice: data.correctPrice,
    guessedPrice: price,
    score: data.score
  }

  setMaxScore(MaxScore + 500);
  setScore(Score + data.score);

  setTodaysGuesses(prev =>
    prev.map((value, i) => i === (TodaysStep-1) ? data.score : value)
  );

  setGuessesData(prev => {
      if (!prev) return prev;

      return {
          ...prev,
          data: [...prev.data, guessResponse]
      };
  });

  if(TodaysStep==5) //Guardar score
  {
    if(data.position<=10 && data.position>0)  //Entra en top 10
    {
      setRankingPosition(data.position);
      setNameSet(false);
    }
  }

  setTimeout(() =>
  {
    showNextProduct(TodaysProducts!!.productos, TodaysStep);
  },
  2000);
  
  return guessResponse;
      
}

async function submitLeaderboardEntry(name:string) {

  if(localSave?.uuid == null) return;  //por si es nulo, no debería darse el caso

  const res =  await fetch(`${API}/daily/savegame`, { //Reutilizado de arriba, sacar a funcion más adelante
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      uuid: localSave.uuid,
      name: name
    }),
  });

  const leaderboardEntryID : number = await res.json();

    setGuessesData(prev => {
      if (!prev) return prev;

      return {
          ...prev,
          leaderboardEntryID: leaderboardEntryID
      };
  });

}


  async function showNextProduct(productos: ProductData[], step: number) {
    setProduct(productos[step]!!);
    if(step>4)
    {
      loadDistribution();
      loadRanking();
    }

    setTodaysStep(step+1);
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

              {acabado && (nameSet ? 
              ( //Summary
                TodaysProducts && localSave && LeaderboardRanked && nameSet && guessesData && (
                <DailySummary
                  products={TodaysProducts.productos}
                  guesses={guessesData.data}
                  distribution={Distribution}   // los 10 números de /api/daily/distribution, o null mientras carga
                  date={localSave.fecha}
                  ranking={LeaderboardRanked}
                  entryID={guessesData.leaderboardEntryID}
                />
              )
            )
            :
            ( //Seleccion de nombre (estás en top 10)
              <NameSelector
              position={rankingPosition}
              onSelect={async (name) => 
                {
                  await submitLeaderboardEntry(name);
                  await loadRanking();  //Para que se actualize el nombre antes de mostrar el summary
                  setNameSet(true);
                }}/>
            ))
            }
            {!acabado &&( <ProductCard
        product={Product}
        onGuessed={(price) => {

              const data = SendGuess(price);

              return data;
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