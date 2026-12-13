"use client"

import { useEffect, useState } from "react";

import { Rubik } from "next/font/google";

const rubik = Rubik({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const API = "http://localhost:8080/api";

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

export default function ProductCard({ product, onGuessed }: Props) {
  const [LoadedProduct, setLoadedProduct] = useState<ProductData | null>(null); //Para que la imagen no cargue después del resto de informacion
  const [GuessResponded, setGuessResponded] = useState<GuessResponse | null>(null);

  const [GuessedPrice, setGuessedPrice] = useState(0);
  const [InputPrice, setInputPrice] = useState(""); //Solo se cambia a GuessedPrice formateado on Blur

  useEffect(() => {
    setGuessResponded(null);   // Producto nuevo → se borra el resultado anterior
  }, [product]);

  async function submitGuess() {

    const res = await fetch(`${API}/guess`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: LoadedProduct!!.id,
        guessedPrice: GuessedPrice,
      }),
    });

    const data: GuessResponse = await res.json();   // JSON a objeto
    data.guessedPrice = GuessedPrice;
    setGuessResponded(data);
    onGuessed(data);
  }

  function AmountFormat(Amount: number): string
  {
    if (isNaN(Amount) || Amount<=0) return "-";
    return Amount.toFixed(2).replace(".", ",") + " €";
  }

  return (
    <div style={{backgroundColor: 'black', padding: 16, borderRadius: 20}} className="space-y-6 ">
      <h1 title={product?.name} className={`h-14 line-clamp-2 text-center ${rubik.className}`} style={{width: 380, color:'white' ,alignSelf: 'center', fontFamily: 'Rubik, sans-serif', fontWeight: 700, fontSize: 20, textAlign: 'center'}} >{LoadedProduct ? LoadedProduct.name + " " + LoadedProduct.unit_size + LoadedProduct.size_format: "No hay producto"}</h1>
      {product && (
        <div className="space-y-5">

          <div style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
            <img style={{ width: 320, height: 'auto'}} src={product.image} onLoad={() => {setLoadedProduct(product); setGuessedPrice(0); setInputPrice("");}} className="rounded"/>  {/**Se avisa que ha cargado la imagen para cargar el resto**/}
          </div>

          <div className="flex flex-row gap-3" style={{ width: '100%', justifyContent: 'center'}}>

            <input placeholder="0,00 €" style={{ width:120, backgroundColor:'white'}} type="text" id="" className="placeholder-black rounded block w-full px-3 py-2.5 border text-sm focus:border-brand" min="0" step="0.1" onChange={(e) => setInputPrice(e.target.value)}
              onBlur={(e) => {
                var texto = e.target.value;
                var i = 1;

                while(texto.charAt(texto.length-i)==' ')  //Por si hay espacios al final, antes del simbolo de euro, que sean ignorados
                {
                  i++;
                }

                if(texto.charAt(texto.length-i)=='€')
                {
                  texto = texto.slice(0,texto.length-i)
                }
                const price = Number(texto.replace(",", "."));

                const priceFinal = Number.isNaN(price) ? 0 : price; //Por si es texto

              
                setGuessedPrice(priceFinal);
                setInputPrice(AmountFormat(priceFinal));
              }}
              value={InputPrice} disabled = {GuessResponded!=null} autoComplete="false"/>

            <button
            onClick={() => submitGuess()}
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition-opacity" disabled = {GuessResponded!=null}>
              Enviar
            </button>
          </div>
          <div style={{width:'100%'}} className="flex items-center justify-center">
            <h1 style={{color:'lightgray'}}>{GuessResponded ? "Puntuación: " + GuessResponded.puntuation + "/500, precio correcto: " + AmountFormat(GuessResponded.correctPrice): ""}</h1>
          </div>
        </div>
      )}
    </div>
  );
}