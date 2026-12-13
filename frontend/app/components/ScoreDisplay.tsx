"use client"

import { useEffect, useRef, useState } from "react";

function useCountUp(value: number, duration = 900) {
  const [display, setDisplay] = useState(value);
  const displayRef = useRef(0);

  useEffect(() => {
    const from = displayRef.current;   // si se interrumpe, sigue desde lo que se ve
    const to = value;
    if (from === to) return;

    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = Math.round(from + (to - from) * eased);
      displayRef.current = v;
      setDisplay(v);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return display;
}


function useFade(fadein: boolean, duration = 500) {
  const [display, setDisplay] = useState( fadein ? 0 : 1 ); //Si es un fadein empieza con 0, si es fadeout empieza con 1
  const displayRef = useRef( fadein ? 0 : 1 );

  useEffect(() => {
    const from = displayRef.current;   // si se interrumpe, sigue desde lo que se ve
    const to = fadein ? 1 : 0;
    if (from === to) return;

    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = from + (to - from) * eased;
      displayRef.current = v;
      setDisplay(v);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fadein, duration]);

  return display;
}

type Props = {
  score: number;
  maxScore: number;
};



export default function ScoreDisplay({ score, maxScore }: Props) {
  const animatedScore = useCountUp(score);
  const animatedMax = useCountUp(maxScore, 600);


  const prevScore = useRef(0);
  const [gain, setGain] = useState<{ amount: number; key: number } | null>(null);
  const [gainFadeout, setGainFadeout] = useState(false);
  const gainOpacity = useFade(!gainFadeout, 500);

  const [wholeBlockFadeout, setwholeBlockFadeout] = useState(false);
  const wholeBlockOpacity = useFade(!wholeBlockFadeout, 500);


  useEffect(() => { //Fade in del bloque completo, se ejecuta cuando se activa
    setwholeBlockFadeout(false);
  }, []);

  useEffect(() => {
    const diff = score - prevScore.current;
    console.log(prevScore.current);
    prevScore.current = score;

    if (diff <= 0) return; 
    setGain({ amount: diff, key: Date.now() });
    setGainFadeout(false);

    var timeout = setTimeout(() => {  //Animación del texto de score gained
      setGainFadeout(true);

      timeout = setTimeout(() => {
        setGain(null);
      }, 500);
    }, 2000);


    return () => clearTimeout(timeout);
  }, [score]);


  const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;

  return (
    <div className="relative w-56" style={{ opacity: wholeBlockOpacity }}>
      <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
        Puntuación
      </p>

      <div className="flex items-baseline gap-1">
        <span key={gain?.key} className="score-bump inline-block text-4xl font-black tabular-nums">
          {animatedScore}
        </span>
        <span className="text-lg font-bold text-neutral-400 tabular-nums">
          / {animatedMax}
        </span>
      </div>

      {gain && (
        <span
          className="float-up absolute left-0 -top-4 text-sm font-bold tabular-nums" style={{ opacity: gainOpacity, color: "hsl(113.6 65% 45%)" }}
        >
          +{gain.amount}
        </span>
      )}

      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
        <div
          className="h-full rounded-full bg-black transition-[width] duration-700 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}