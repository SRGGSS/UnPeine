"use client"

import { Rubik } from "next/font/google";
import { useState } from "react";

const rubik = Rubik({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

type Props = {
  position: number;
  onSelect: (name: string) => void;
};

export default function NameSelector({ position, onSelect }: Props) {

    const [selectedName, setSelectedName] = useState("");


    return (
        <div style={{ backgroundColor: "black", padding: 16, borderRadius: 20 }} className="w-[calc(100vw-2rem)] md:w-102 space-y-6 text-white">
            <div className="flex items-center justify-center ">
              <p className="mt-1 text-bg text-neutral-300 ">
              ¡Has entrado en el <span className="font-bold text-white">TOP {position}</span>! Introduce un nombre
              </p>
            </div>

            <div className="flex flex-row gap-3" style={{ width: '100%', justifyContent: 'center'}}>

            <input placeholder="Username para el ranking" style={{ width:180}} type="text" className="placeholder-lightgray text-lg font-bold text-white rounded-full block flex-1 px-3 py-2.5  text-sm bg-neutral-900 focus:border-brand" maxLength={22} onChange={(e) => {setSelectedName(e.target.value)}}
              value={selectedName} autoComplete="false"
              onKeyDown={(e) => { 
                if (e.key === "Enter") {
                    onSelect(selectedName);
                  }
              }}/>

            <button
            onClick={() => onSelect(selectedName)}
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black disabled:opacity-50 transition-opacity duration-200"
            disabled={selectedName.length<1}> {/*Si no hay texto escrito*/}
              Enviar
            </button>
          </div>
        </div>
    );
}