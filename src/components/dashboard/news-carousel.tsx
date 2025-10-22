"use client";

import React, { useEffect, useState } from "react";
import { Carousel, Card } from "@/components/ui/apple-cards-carousel";
import type { NewsItem } from "@/lib/types";
import { useFirestore } from "@/firebase";
import { listenToNews } from "@/lib/news-actions";
import { Skeleton } from "@/components/ui/skeleton";

export function NewsCarousel() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const firestore = useFirestore();

  useEffect(() => {
    if (!firestore) return;

    const unsubscribe = listenToNews(
      firestore,
      (newsData) => {
        setNews(newsData);
        setIsLoading(false);
      },
      (error) => {
        console.error("Failed to load news for carousel", error);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [firestore]);

  if (isLoading) {
    return (
        <div className="w-full h-full py-4">
            <h2 className="max-w-7xl pl-4 mx-auto text-xl md:text-3xl font-bold text-neutral-800 dark:text-neutral-200 font-headline">
                Noticias y Anuncios
            </h2>
             <div className="flex items-start w-full max-w-7xl mx-auto overflow-hidden space-x-8 md:space-x-14 px-4 md:px-8 py-14">
                <div className="shrink-0 w-[80%] md:w-[60%]">
                    <Skeleton className="rounded-2xl md:rounded-3xl w-full h-[25vh] md:h-[30vh]" />
                </div>
                 <div className="shrink-0 w-[80%] md:w-[60%]">
                    <Skeleton className="rounded-2xl md:rounded-3xl w-full h-[25vh] md:h-[30vh]" />
                </div>
            </div>
        </div>
    );
  }

  if (news.length === 0) {
    return null; // Don't render anything if there are no news items
  }

  const cards = news.map((card, index) => (
    <Card 
        key={card.id} 
        card={{...card, content: <DummyContent />}} // content is still dummy
        index={index} 
    />
  ));

  return (
    <div className="w-full h-full py-4">
      <h2
        className="max-w-7xl pl-4 mx-auto text-xl md:text-3xl font-bold text-neutral-800 dark:text-neutral-200 font-headline">
        Noticias y Anuncios
      </h2>
      <Carousel items={cards} />
    </div>
  );
}

// DummyContent remains as a placeholder for the expanded card view, which is not editable.
const DummyContent = () => {
  return (
    <>
      {[...new Array(1).fill(1)].map((_, index) => {
        return (
          <div
            key={"dummy-content" + index}
            className="bg-[#F5F5F7] dark:bg-neutral-800 p-8 md:p-14 rounded-3xl mb-4">
            <p
              className="text-neutral-600 dark:text-neutral-400 text-base md:text-xl font-sans max-w-3xl mx-auto">
              <span className="font-bold text-neutral-700 dark:text-neutral-200">
                Este es un contenido de ejemplo.
              </span>{" "}
              Aquí iría el contenido detallado del anuncio o la noticia, explicando los puntos más importantes a la comunidad educativa. La edición de este contenido no es parte del alcance actual.
            </p>
            <img
              src="https://assets.aceternity.com/macbook.png"
              alt="Macbook mockup from Aceternity UI"
              height="500"
              width="500"
              className="md:w-1/2 md:h-1/2 h-full w-full mx-auto object-contain" />
          </div>
        );
      })}
    </>
  );
};
