"use client"

import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import ProductCard, { GuessResponse, ProductData } from "../components/ProductCard";
import ScoreDisplay from "../components/ScoreDisplay";
import SuggestionsComoponent from "../components/SuggestionsComponent";


export default function Home() {
  const [Product, setProduct] = useState<ProductData | null>(null);
  const [Score, setScore] = useState(0);
  const [MaxScore, setMaxScore] = useState(0);

  async function loadProduct() {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/endless/round`);
    const data: ProductData = await res.json();   // JSON a objeto
    setProduct(data);
  }

  async function SendGuess(price:number, productId: string) {

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/guess`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: productId,
        guessedPrice: price,
      }),
    });

    const data: GuessResponse = await res.json();   // JSON a objeto
    
    data.guessedPrice = price;

    setMaxScore(MaxScore + 500);
    setScore(Score + data.score);
    setTimeout(() => {
      loadProduct();
    }, 2000);

    return data;
    
  }

  useEffect(() => {
    if(Product==null) //Para que no recargue si ha salido momentaneamente de endless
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
          product={Product}
          onGuessed={(price, productId) => {
            return SendGuess(price, productId);
          }}
        />
        {MaxScore>0 && 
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