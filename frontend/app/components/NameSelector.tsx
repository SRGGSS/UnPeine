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
        <div style={{ backgroundColor: "black", padding: 16, borderRadius: 20 }} className="w-102 space-y-6 text-white">
            <h1 className={`h-14 line-clamp-2 text-center ${rubik.className}`} style={{width: 380, color:'white' ,alignSelf: 'center', fontFamily: 'Rubik, sans-serif', fontWeight: 700, fontSize: 20, textAlign: 'center'}} >Estás en la posición {position}, introduce tu nombre</h1>

            <div className="flex flex-row gap-3" style={{ width: '100%', justifyContent: 'center'}}>

            <input placeholder="Tu nombre" style={{ width:180, backgroundColor:'white'}} type="text" className="placeholder-black rounded block w-full px-3 py-2.5 border text-sm focus:border-brand text-black" maxLength={30} onChange={(e) => {setSelectedName(e.target.value)}}
              value={selectedName} autoComplete="false"/>

            <button
            onClick={() => onSelect(selectedName)}
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition-opacity"
            disabled={selectedName.length<1}> {/*Si no hay texto escrito*/}
              Enviar
            </button>
          </div>
        </div>
    );
}