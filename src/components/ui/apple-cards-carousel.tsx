"use client";
import { motion, useScroll, useTransform, useMotionValue } from "framer-motion";
import React, { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { Balancer } from "react-wrap-balancer";

export const Carousel = ({
  items,
  active,
}: {
  items: React.ReactNode[];
  active?: any;
}) => {
  const ref = useRef<any>(null);
  const { scrollXProgress } = useScroll({
    container: ref,
  });
  return (
    <>
      <div
        ref={ref}
        className="flex items-start w-full max-w-7xl mx-auto overflow-x-auto space-x-8 md:space-x-14 px-4 md:px-8 py-14 no-scrollbar"
      >
        {items.map((item, index) => (
          <div className="shrink-0 w-[80%] md:w-[60%]" key={index}>
            {item}
          </div>
        ))}
      </div>
      <div className="flex justify-center w-full">
        <div className="flex items-center justify-center mt-2 md:mt-4">
          {items.map((_, index) => (
            <motion.div
              key={`dot-${index}`}
              className={cn(
                "h-1.5 w-1.5 rounded-full bg-neutral-300 mx-1",
                "transition-colors duration-200"
              )}
            ></motion.div>
          ))}
        </div>
      </div>
    </>
  );
};

export const Card = ({
  card,
  index,
}: {
  card: {
    src: string;
    title: string;
    category: string;
    content: React.ReactNode;
  };
  index: number;
}) => {
  const [active, setActive] = useState(false);
  return (
    <motion.div
      onHoverStart={() => setActive(true)}
      onHoverEnd={() => setActive(false)}
      className="rounded-2xl md:rounded-3xl overflow-hidden group"
    >
      <div className="relative w-full h-[15vh] md:h-[20vh] overflow-hidden">
        <motion.div
          layoutId={`image-${card.src}`}
          className="w-full h-full"
        >
          <Image
            src={card.src}
            height="1000"
            width="1000"
            className={cn(
              "w-full h-full object-cover brightness-75 group-hover:brightness-100",
              "transition-all duration-300"
            )}
            alt={card.title}
            priority
          />
        </motion.div>
      </div>
      <div className="p-4 md:p-8 bg-[#F5F5F7] dark:bg-neutral-900">
        <div className="flex justify-between items-start">
          <motion.div layoutId={`category-${card.src}`}>
            <p className="text-sm md:text-base font-medium text-neutral-500">
              <Balancer>{card.category}</Balancer>
            </p>
          </motion.div>
          <motion.div
            layoutId={`title-${card.src}`}
            className="max-w-xs text-right"
          >
            <h2 className="text-base md:text-xl font-semibold text-neutral-700 dark:text-neutral-200">
              <Balancer>{card.title}</Balancer>
            </h2>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};
