"use client"
import Link from "next/link";
import Navbar from "./components/Navbar";

import { Rubik } from "next/font/google";
import { useEffect, useState } from "react";
import SuggestionsComoponent from "./components/SuggestionsComponent";
import { GuessData } from "./daily/page";

const rubik = Rubik({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const STORAGE_KEY = "daily_result";   //Clave de localStorage


//Métodos reutilizados, a futuro moverlos todos a archivo común
function todaysDate(): string
{
  return new Intl.DateTimeFormat('en-CA', {
                timeZone: "Europe/Madrid",  //Madrid para que sea coherente con DateProvider
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
              }).format(new Date());
}

function scoreColor(points: number) {
  const t = Math.max(0, Math.min(1, points / 500));
  const hue = t * 142;                    // 0 = rojo, 142 = verde
  return `hsl(${hue} 65% 45%)`;           // tonos apagados, no RGB puro
}



type TodayResult = { score: number; points: number[]; numIntentados: number };


export default function Home() {
  const [todayResult, setTodayResult] = useState<TodayResult | null>(null);
  const [todaysDay, setTodaysDay] = useState(0);
  const [todaysMonth, setTodaysMonth] = useState("");
  

  function setDayandMonth()
  {
    const date = new Date(
        new Date().toLocaleString("en-US", {
            timeZone: "Europe/Madrid"
        })
    );

    setTodaysDay(date.getDate())

    let Mes = "";
    
    switch (date.getMonth()) {
    case 0: 
      Mes = "En";
      break;
    case 1: 
      Mes = "Feb";
      break;
    case 2: 
      Mes = "Mar";
      break;
    case 3: 
      Mes = "Abr";
      break;
    case 4: 
      Mes = "May";
      break;
    case 5: 
      Mes = "Jun";
      break;
    case 6: 
      Mes = "Jul";
      break;
    case 7: 
      Mes = "Ag";
      break;
    case 8: 
      Mes = "Sep";
      break;
    case 9: 
      Mes = "Oct";
      break;
    case 10: 
      Mes = "Nov";
      break;
    case 11: 
      Mes = "Dic";
    break;
}
    setTodaysMonth(Mes)
  }

  useEffect(() => {
    
    const cargarDatos = async () => {
    setDayandMonth();
    
    try {
      const localSave = window.localStorage.getItem(STORAGE_KEY); //Coge los datos guardados en navegador para acceder al uuid, si existe

      if (localSave) {
        const enJSON = JSON.parse(localSave);

        const hoy = todaysDate();


        if (enJSON != null && enJSON.fecha == hoy) {
          //Accede a SavedGameRepository con el uuid
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/daily/getdata?uuid=${enJSON.uuid}`);
          const data: GuessData[] = (await res.json()).data;
          
          const puntos: number[] = data.map( guess => guess.score);

          const intentados = data.length;
          setTodayResult({ score: puntos.reduce((a, b) => a + b, 0),points: puntos ,numIntentados: intentados });
        }
      }
    } catch { 
      console.error("Error al obtener la partida diaria en la página principal");
    }

    
    };
    cargarDatos();
  }, []);

  return (
    <div className="flex flex-col flex-1 items-center justify-start pt-24 pb-10 md:justify-center md:pt-0 md:pb-0 bg-white font-sans">
      <Navbar />
      <SuggestionsComoponent/>



      <div className="w-full px-4 md:w-196 md:px-0">
        
        <div className="mb-6 text-center">
          <h1 className={`${rubik.className} text-3xl font-black tracking-tight text-black sm:text-5xl`}>
            ¿Cuánto cuesta?
          </h1>
          <h1 className="mt-3 text-neutral-500">
            Adivina el precio de estos productos de supermercado.
          </h1>
          <h1 className="text-neutral-500">
            ¿Sabes lo que vale un peine o has perdido el contacto con la realidad?
          </h1>
        </div>
        
        <h1 className="text-bg font-semibold tracking-wide uppercase text-neutral-700 mr-auto ml-6 mb-2">Modos de Juego</h1>

        {/*Apartado Reto Diario*/}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-14 items-center">
          <div style={{ backgroundColor: "black", borderRadius: 20, height: '100%' }} className="flex flex-col px-6 py-4 space-y-6 text-white flex-1">
            
            
            <div className="mt-1">

              <div className="flex flex-row justify-between items-center h-10">
                <p className={`${rubik.className} text-2xl font-black text-neutral-400`}>
                  <span className={`${rubik.className} text-3xl font-black text-neutral-200`}>{`${todaysDay}`}</span> {`${todaysMonth}`}
                </p>
                

                <span
                  className="inline-flex h-6 rounded-full bg-neutral-900 px-3 text-xs font-semibold text-neutral-200 tabular-nums items-center">
                  5 Productos
                </span>
              </div>
  
              <h1 className={`${rubik.className} text-3xl font-bold`}>Reto Diario</h1>

            </div>

            <p style={{color:'lightgray'}} className="text-xs md:h-12 font-semibold uppercase tracking-widest md:mr-8">
              Adivina el precio de los productos de hoy y descubre tu posición en el ranking.
            </p>

            {/*Las barras de puntuación de cada producto*/}
            <div className="mt-5 flex gap-1.5">
              {[...Array(5)].map((_, i) => {
                const points = todayResult?.points[i];
                const numIntentados = todayResult? todayResult.numIntentados : 0;
                return (
                  <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-800">
                    {numIntentados > i && (
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${(points!! / 500) * 100}%`, backgroundColor: scoreColor(points!!) }}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between mt-auto py-2">
              <div className="mt-1 flex flex-col justify-between text-[12px] text-neutral-500 tabular-nums">
                <h1 style={{color:'lightgray'}} className="text-[10px] font-semibold uppercase tracking-widest">Puntuación de hoy</h1>
                <h1 className={`${rubik.className} text-xl font-black text-white tabular-nums`}>{`${todayResult ? todayResult?.score : "-"}`} <span className="text-sm font-bold text-neutral-400">{`${todayResult ? "/ " + todayResult?.numIntentados*500 : ""}`}</span></h1>
              </div>
              <Link href={"/daily"}
                className="flex-none self-center h-fit w-fit rounded-full bg-white px-5 py-2 text-sm font-semibold text-black disabled:opacity-50 transition-opacity duration-200">
                  {todayResult ? todayResult.numIntentados<1 ? `Jugar` : todayResult.numIntentados<5 ? `Continuar` : `Resultados`  : `Jugar` }
              </Link>
            </div>
          </div>




          {/*Apartado Modo Infinito*/}
          <div style={{ backgroundColor: "black", borderRadius: 20, height: '100%'  }} className="flex flex-col px-6 py-4 space-y-6 text-white flex-1">

            <div className="mt-1">

              <div className="flex flex-row justify-between items-center h-10">
                <span className={`${rubik.className} text-4xl font-black text-neutral-300`}>∞</span>

                <span
                  className="inline-flex h-6 rounded-full bg-neutral-900 px-3 text-xs font-semibold text-neutral-200 tabular-nums items-center">
                  Ilimitado
                </span>
              </div>
  
              <h1 className={`${rubik.className} text-3xl font-bold`}>Modo Infinito</h1>

            </div>

            <p style={{color:'lightgray'}} className="text-xs md:h-12 font-semibold uppercase tracking-widest md:mr-8">
              Prueba tu conocimiento con una cantidad ilimitada de productos.
            </p>

            <div className="mt-5 flex gap-1.5 [mask-image:linear-gradient(to_right,black_40%,transparent)]">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-1.5 flex-1 rounded-full bg-neutral-700" />
              ))}
            </div>

            <div className="flex justify-between mt-auto py-2">
              <div></div> {/*A futuro: Hacer aquí señal de puntuación máxima (a lo mejor?)*/}
              <Link href={"/endless"}
                className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-black disabled:opacity-50 transition-opacity duration-200">
                  Jugar
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
