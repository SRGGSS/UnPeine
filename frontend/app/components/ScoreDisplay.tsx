"use client"

import { useEffect, useRef, useState } from "react";

function useCountUp(value: number, duration = 900) {
  const [display, setDisplay] = useState(value);
  const displayRef = useRef(0);

  useEffect(() => {
    const from = displayRef.current;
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

type Props = {
  score: number;
  maxScore: number;
};



export default function ScoreDisplay({ score, maxScore }: Props) {
  const animatedScore = useCountUp(score);
  const animatedMax = useCountUp(maxScore, 600);


  const prevScore = useRef(0);
  const [gain, setGain] = useState<{ amount: number; key: number } | null>(null);

  const [gainVisible, setGainVisible] = useState(false);
  const [wholeBlockVisible, setWholeBlockVisible] = useState(false);


  useEffect(() => { //Fade in at the start
    setWholeBlockVisible(true);
  }, []);

  useEffect(() => {
    const diff = score - prevScore.current;
    console.log(prevScore.current);
    prevScore.current = score;

    if (diff <= 0) return; 
    setGain({ amount: diff, key: Date.now() });
    setGainVisible(true);

    var timeout = setTimeout(() => {  //Score text animations
      setGainVisible(false);

      timeout = setTimeout(() => {
        setGain(null);
      }, 500);
    }, 2000);


    return () => clearTimeout(timeout);
  }, [score]);


  const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;

  return (
    <div className={`relative w-56 ${wholeBlockVisible ? "opacity-100" : "opacity-0"} transition-opacity duration-900`}>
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
          className={`float-up absolute left-0 -top-4 text-sm font-bold tabular-nums ${gainVisible ? "opacity-100" : "opacity-0"} transition-opacity duration-900`} style={{color: "hsl(113.6 65% 45%)" }}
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