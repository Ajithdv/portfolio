"use client";

import React from "react";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";

export default function ThreeDCardDemo() {
  return (
    <CardContainer className="inter-var" containerClassName="py-4">
      <CardBody className="bg-gray-50 relative group/card  dark:hover:shadow-2xl dark:hover:shadow-emerald-500/[0.1] dark:bg-black dark:border-white/[0.2] border-black/[0.1] w-auto sm:w-[30rem] h-auto rounded-xl p-6 border  ">
        <CardItem
          translateZ="50"
          className="text-xl font-bold text-neutral-600 dark:text-white"
        >
          Ajith D — Creative Studio
        </CardItem>
        <CardItem
          as="p"
          translateZ="60"
          className="text-neutral-500 text-sm max-w-sm mt-2 dark:text-neutral-300"
        >
          Video Editor, Motion Graphics &amp; Graphic Designer based in Trichy, TN
        </CardItem>
        <CardItem
          translateZ="100"
          rotateX={20}
          rotateZ={-10}
          className="w-full mt-4"
        >
          <img
            src="./images/profile-square.jpg"
            height="1000"
            width="1000"
            className="h-64 w-full object-cover object-top rounded-xl group-hover/card:shadow-xl"
            alt="Ajith D"
          />
        </CardItem>
        <div className="flex justify-between items-center mt-12">
          <CardItem
            translateZ={20}
            translateX={-40}
            as="a"
            href="#projects"
            className="px-4 py-2 rounded-xl text-xs font-normal dark:text-white"
          >
            View work →
          </CardItem>
          <CardItem
            translateZ={20}
            translateX={40}
            as="a"
            href="#contact"
            className="px-4 py-2 rounded-xl bg-black dark:bg-white dark:text-black text-white text-xs font-bold"
          >
            Let&apos;s Talk
          </CardItem>
        </div>
      </CardBody>
    </CardContainer>
  );
}
