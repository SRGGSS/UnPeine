"use client"

import { useEffect, useState } from "react";

import { Rubik } from "next/font/google";

const rubik = Rubik({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});


export type ProductData = {
  id: string;
  name: string;
  image: string;
  size_format: string;
  unit_size: number;
};

export type GuessResponse = {
  correctPrice: number;
  guessedPrice: number;
  puntuation: number
};

type Props = {
  product: ProductData | null;
  onGuessed: (result: GuessResponse) => void;
};

// Mismo degradado que el resumen (mover a un archivo común)
function scoreColor(points: number, whitened: boolean)
{
  if(points == 500) //Perfecto
  {
    return `hsl(45 100% 50%)`
  }
  
  const t = Math.max(0, Math.min(1, points / 500));
  const hue = t * 142;
  return `hsl(${hue} 65% ${whitened? '75%' : '45%' })`;
}

export default function ProductCard({ product, onGuessed }: Props) {
  const [LoadedProduct, setLoadedProduct] = useState<ProductData | null>(null); //Para que la imagen no cargue después del resto de informacion
  const [GuessResponded, setGuessResponded] = useState<GuessResponse | null>(null);

  const [GuessedPrice, setGuessedPrice] = useState(0);
  const [InputPrice, setInputPrice] = useState(""); //Solo se cambia a GuessedPrice formateado on Blur

  useEffect(() => {
    setGuessResponded(null);   // Producto nuevo → se borra el resultado anterior
  }, [product]);

  async function submitGuess(price: number) {

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/guess`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: LoadedProduct!!.id,
        guessedPrice: price,
      }),
    });

    const data: GuessResponse = await res.json();   // JSON a objeto
    data.guessedPrice = price;
    setGuessResponded(data);
    onGuessed(data);
  }

  function AmountFormat(Amount: number): string
  {
    if (isNaN(Amount) || Amount<=0) return "";
    return Amount.toFixed(2).replace(".", ",") + " €";
  }


  function formatPrice (texto: String)  {  //Sacado de input, para poder ser llamado en OnEnter
  var i = 1;

  while (texto.charAt(texto.length-i) == ' ') {
    i++;
  }

  if (texto.charAt(texto.length-i) == '€') {
    texto = texto.slice(0, texto.length-i);
  }

  const price = Number(texto.replace(",", "."));
  const priceFinal = Number.isNaN(price) ? 0 : price;

  setGuessedPrice(priceFinal);
  setInputPrice(AmountFormat(priceFinal));

  return priceFinal;
};

  return (
    <div style={{ backgroundColor: "black", borderRadius: 20}} className="pt-5 w-[calc(100vw-2rem)] md:w-102 space-y-4 text-center p-4">
      <div className="text-white space-y-1">
        <h1 style={{color:'lightgray'}} className="text-xs font-semibold uppercase tracking-widest">¿Cuánto cuesta?</h1>
        <h1 title={product?.name} className={`${rubik.className} h-12 flex items-center justify-center text-xl font-bold leading-tight`}>
          <span className="line-clamp-2">{LoadedProduct ? LoadedProduct.name : "Cargando producto..."}</span>
        </h1> 
        <span
          className="inline-flex h-6 rounded-full bg-neutral-900 px-3 text-xs font-semibold text-neutral-300 tabular-nums items-center"
          style={{ visibility: LoadedProduct ? "visible" : "hidden" }}
        >
          {LoadedProduct ? LoadedProduct.unit_size + " " + LoadedProduct.size_format : ""}
        </span>
      </div>
      
      {product && (
        <div className="space-y-5">

          <div style={{  display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: 'white', borderRadius: '14px'}} className="mx-2">
            <img src={product.image} onLoad={() => {setLoadedProduct(product); setGuessedPrice(0); setInputPrice("");}} className="rounded w-full max-w-80 h-auto"/>  {/**Se avisa que ha cargado la imagen para cargar el resto**/}
          </div>

          <div>
            <div className="flex flex-row gap-3" style={{justifyContent: 'center'}}>

              <input placeholder="0,00 €" style={{ width:120}} type="text" id="" className="placeholder-lightgray text-lg font-bold text-white rounded-full block flex-1 px-3 py-2.5  text-sm bg-neutral-900 focus:border-brand" min="0" step="0.1" onChange={(e) => setInputPrice(e.target.value)}
                onBlur={(e) => {
                  formatPrice(e.target.value)
                }}
                value={InputPrice} disabled = {GuessResponded!=null} autoComplete="false" 
                onKeyDown={(e) => { //Enter estando seleccionado
                  if (e.key === "Enter") {
                      submitGuess(formatPrice(e.currentTarget.value));
                    }
                }
              }/>

              <button
              onClick={() => submitGuess(GuessedPrice)}
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black disabled:opacity-50 transition-opacity duration-200" disabled = {GuessResponded!=null}>
                Enviar
              </button>
            </div>
            <div className="h-15 mt-3">
              {GuessResponded ? (
                <div className="grid h-full grid-cols-2 gap-2">
                  <div className="flex flex-col justify-center rounded-xl bg-neutral-900 px-3">
                    <p className="text-[0.6rem] font-semibold tracking-widest text-neutral-400">PRECIO REAL</p>
                    <p className={`${rubik.className} text-xl font-black text-white`}>
                      {AmountFormat(GuessResponded.correctPrice)}
                    </p>
                  </div>
                  <div className="flex flex-col justify-center  rounded-xl bg-neutral-900 px-3">
                    <p className="text-[0.6rem] font-semibold tracking-widest text-neutral-400">PUNTOS</p>
                    <p
                      className={`${rubik.className} score-bump text-xl font-black`}
                      style={{ color: scoreColor(GuessResponded.puntuation, true) }}
                    >
                      +{GuessResponded.puntuation}
                      <span className="text-sm font-bold text-neutral-400"> / 500</span>
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center  justify-center h-full">
                  <h1 style={{color:'lightgray'}} className="text-xs font-semibold uppercase tracking-widest">Escribe un precio y pulsa Enter</h1>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}