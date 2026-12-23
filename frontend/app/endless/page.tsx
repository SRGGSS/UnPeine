"use client"

import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import ProductCard, { GuessResponse, ProductData } from "../components/ProductCard";
import ScoreDisplay from "../components/ScoreDisplay";
import SuggestionsComoponent from "../components/SuggestionsComponent";


export default function Home() {
  const [product, setProduct] = useState<ProductData | null>(null);
  const [score, setScore] = useState(0);
  const [maxScore, setMaxScore] = useState(0);

  const API = process.env.NEXT_PUBLIC_API_URL;

  async function loadProduct() {
    const res = await fetch(`${API}/endless/round`);
    const data: ProductData = await res.json();   // JSON a objeto
    setProduct(data);
  }

  async function SendGuess(price:number, productId: string) {

    const res = await fetch(`${API}/guess`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: productId,
        guessedPrice: price,
      }),
    });

    if(!res.ok)
    {
      console.error("Error while sending guess");
      const guessResponse : GuessResponse = {
        correctPrice: price,
        guessedPrice: 0,
        score: 0
      }
      return guessResponse;
    }

    const data: GuessResponse = await res.json();   // JSON to object
    
    data.guessedPrice = price;

    setMaxScore(maxScore + 500);
    setScore(score + data.score);

    setTimeout(() => {  //To let the result show
      loadProduct();
    }, 2000);

    return data;
    
  }

  useEffect(() => {
    if(product==null) //So it doesn't reload if in the middle of a game
    {
      loadProduct()
    }
  }, []);


  return (
    <div className="flex flex-col flex-1 items-center justify-start pt-20 pb-10 md:justify-center md:pt-0 md:pb-0 bg-white font-sans">
        <Navbar />
        <SuggestionsComoponent/>

        <div className="relative flex flex-col items-center justify-center md:flex-row">
        <ProductCard
          product={product}
          onGuessed={(price, productId) => {
            return SendGuess(price, productId);
          }}
        />
        {maxScore>0 && 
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