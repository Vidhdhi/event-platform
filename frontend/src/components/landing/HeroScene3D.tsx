"use client";

import dynamic from "next/dynamic";

// three.js only runs in the browser, so the scene is loaded client-side
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

export default function HeroScene3D() {
  return <HeroScene />;
}
