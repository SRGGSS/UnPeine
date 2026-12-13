"use client"

import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import ProductCard, { ProductData } from "../components/ProductCard";
import ScoreDisplay from "../components/ScoreDisplay";


export default function Home() {
  const [Product, setProduct] = useState<ProductData | null>(null);
  const [Score, setScore] = useState(0);
  const [MaxScore, setMaxScore] = useState(0);
  const API = "http://localhost:8080/api";

  async function loadProduct() {
    const res = await fetch(`${API}/endless/round`);
    const data: ProductData = await res.json();   // JSON a objeto
    setProduct(data);
  }

  useEffect(() => {
  loadProduct()
  }, []);


  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-white font-sans">
        <Navbar />

        <div className="relative flex items-center justify-center">
        <ProductCard
          product={Product}
          onGuessed={(data) => {
            setMaxScore(MaxScore + 500);
            setScore(Score + data.puntuation);
            setTimeout(() => {
              loadProduct();
            }, 2000);
          }}
        />
        {MaxScore>0 && 
                (
                  <div className="absolute left-full top-2 ml-8">
                    <ScoreDisplay score={Score} maxScore={MaxScore}/>
                  </div>
                )
              }
        
      </div>

    </div>
  );
}