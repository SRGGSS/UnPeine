"use client"

import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import ProductCard, { GuessResponse, ProductData } from "../components/ProductCard";
import ScoreDisplay from "../components/ScoreDisplay";
import DailySummary, { RankingEntry } from "../components/DailySummary";
import NameSelector from "../components/NameSelector";
import SuggestionsComoponent from "../components/SuggestionsComponent";
import { scoreColor, todaysDate } from "../utils/common";

export type DailyProductResponse = {
  products: ProductData[];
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
  date: string;
}


export type ScoreDistribution = {
  ranges: number[];
}

const STORAGE_KEY = 'daily_result';

export default function Home() {
  const [todaysProducts, setTodaysProducts] = useState<DailyProductResponse | null>(null);
  const [distribution, setDistribution] = useState<number[] | null>(null);
  const [leaderboardRanked, setLeaderboardRanked] = useState<RankingEntry[] | null>(null);
  const [todaysStep, setTodaysStep] = useState(0);
  const [product, setProduct] = useState<ProductData | null>(null);
  const [todaysGuesses, setTodaysGuesses] = useState<number[]>([-1,-1,-1,-1,-1])
  const [score, setScore] = useState(0);
  const [maxScore, setMaxScore] = useState(0);
  const [guessesData, setGuessesData] = useState<DataResponse | null>(null)
  const [localSave, setLocalSave] = useState<GuessLocalSave | null>(null) //LocalStorage
  const [rankingPosition, setRankingPosition] = useState(-1);
  const [nameSet, setNameSet] = useState<boolean>(true);    //If name for LeaderboardEntry has been selected


  const finished = todaysStep>5;
  
  const API = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    loadProducts();  //Loads today's products
  }, []);

  async function loadData(uuid : string, retryable: boolean) : Promise<GuessData[]>{  //retryable passed as a parameter to prevent infinite loops
    const res = await fetch(`${API}/daily/getdata?uuid=${uuid}`);

    if(res.status == 404)
    {
      //UUID outdated, replaced with a new one and retried
      if (retryable) {
        const freshUuid = await generateUuid();
        createLocalSave(freshUuid);
        return loadData(freshUuid, false);
      }

      throw new Error(`Error loading daily data (${res.status})`);
    }
    else
    {
      if(!res.ok)
      {
        throw new Error(`Error loading daily data (${res.status})`);
      }
    }

    const data: DataResponse = await res.json();

    setGuessesData(data);

    setMaxScore(data.data.length * 500);

    var score = data.data.reduce((a, b) => a + b.score , 0);

    const newTodaysGuesses = Array.from({ length: 5 }, (_, i) => (i < data.data.length ? data.data[i].score : -1))
    

    setTodaysGuesses(newTodaysGuesses);
    setScore(score);
    return data.data;
  }

    function createLocalSave(uuid: string){

      const newlocalSave : GuessLocalSave = {
                date: todaysDate(),
                uuid: uuid
              }
            setLocalSave(newlocalSave)
    
    }

  async function generateUuid(): Promise<string> {  //Returns a new UUID
    const res = await fetch(`${API}/daily/genuuid`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });

    if (!res.ok) {throw new Error(`Error generando UUID`);}
    return res.json();
  }


  async function loadProducts() {
    const res = await fetch(`${API}/daily/round`);
    const data: DailyProductResponse = await res.json();   //JSON to object
    setTodaysProducts(data);
    
    const localSave = window.localStorage.getItem(STORAGE_KEY);
    
    if (localSave) {
      try{
        const enJSON = JSON.parse(localSave) as GuessLocalSave;

        const hoy = todaysDate();

        if (enJSON != null && enJSON.date == hoy) {   //localSave is up to date

          setLocalSave(enJSON);

          const datos = await loadData(enJSON.uuid, true);

          
          const step = datos.length;  //El siguiente guardado
          showNextProduct(data.products, step);

          return;
        }
      }
      catch(error)
      {
        console.error("Error en load data");
      }
    }
    
    //localSave is null, generate

    const uuid = await generateUuid();
    showNextProduct(data.products, 0);
    setGuessesData({ data: [], leaderboardEntryID: -1 });
    createLocalSave(uuid)
  }

  async function loadDistribution() { //Distribution for the Summary
    const res = await fetch(`${API}/daily/distribution`);
    const data: ScoreDistribution = await res.json();   //JSON to Object
    setDistribution(data.ranges);
  }

  async function loadRanking() {  //Top 10 for the Summary
    const res = await fetch(`${API}/daily/ranking`);
    const data: RankingEntry[] = await res.json();   //JSON to Object
    setLeaderboardRanked(data);
  }


  async function SendGuess(price:number) {  //Sends the guess, retrieves the score, updates the corresponding variables and, if today's game is over, prepares for the leaderboard name to be set if applicable.

    const res = await fetch(`${API}/daily/score`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        guessedPrice: price,
        uuid: localSave?.uuid
      }),
    });

    const data: SavedScoreResponse = await res.json();

    if(!res.ok)
    {
      return null
    }

    const guessResponse : GuessResponse = {
      correctPrice: data.correctPrice,
      guessedPrice: price,
      score: data.score
    }

    setMaxScore(maxScore + 500);
    setScore(score + data.score);

    setTodaysGuesses(prev =>
      prev.map((value, i) => i === (todaysStep-1) ? data.score : value)
    );

    setGuessesData(prev => {
        if (!prev) return prev;

        return {
            ...prev,
            data: [...prev.data, guessResponse]
        };
    });

    if(todaysStep==5)
    {
      if(data.position<=10 && data.position>0)  //In todays top 10
      {
        setRankingPosition(data.position);
        setNameSet(false);
      }
    }

    setTimeout(() =>
    {
      showNextProduct(todaysProducts!!.products, todaysStep);
    },
    2000);
    
    return guessResponse;
        
  }

async function submitLeaderboardEntry(name:string) {  //With the name set, saves the LeaderboardEntry

  if(localSave?.uuid == null) return;  //Checks if null

  const res =  await fetch(`${API}/daily/savegame`, {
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
          leaderboardEntryID: leaderboardEntryID  //Saves the LeaderboardEntry's ID
      };
  });

}


  async function showNextProduct(products: ProductData[], step: number) {
    if(step>=5)  //finished
    {
      loadDistribution();
      loadRanking();
      setTodaysStep(6);
    }
    else
    {
      setProduct(products[step]!!);
      setTodaysStep(step+1);
    }
  }



  useEffect(() => { //Autosaves localSave in LocalStorage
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

              {finished && (nameSet ? 
              ( //Summary
                todaysProducts && localSave && leaderboardRanked && nameSet && guessesData && (
                <DailySummary
                  products={todaysProducts.products}
                  guesses={guessesData.data}
                  distribution={distribution}
                  date={localSave.date}
                  ranking={leaderboardRanked}
                  entryID={guessesData.leaderboardEntryID}
                />
              )
            )
            :
            ( //If in top 10
              <NameSelector
              position={rankingPosition}
              onSelect={async (name) => 
                {
                  await submitLeaderboardEntry(name); //Await to let the leaderboard be updated before showing summary
                  await loadRanking();
                  setNameSet(true);
                }}/>
            ))
            }
            {!finished &&( <ProductCard
        product={product}
        onGuessed={(price) => {

              const data = SendGuess(price);

              return data;
            }}
            />
            )}
            {!finished && 
        (
          
      <div className="flex flex-row absolute top-full mt-4 w-56 gap-2"> {/* To show the score for each product */}
        {[...Array(5)].map((_, i) => {
          const points = todaysGuesses[i];
          const done = points > -1;
          const current = !done && todaysGuesses.findIndex((g) => g < 0) === i;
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
                    style={{ width: current ? '50%': `${pct}%`, backgroundColor: current ? "darkgrey" : scoreColor(points, false)}}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>)}
      {maxScore>0 && !finished && 
        (
          <div className="order-last mt-4 md:order-none md:mt-0 md:absolute md:left-full md:top-2 md:ml-8">
            <ScoreDisplay score={score} maxScore={maxScore}/>
          </div>
        )
      }
    </div>
    </div>
  );
}