import React from "react";
import { readStore } from "@/lib/serverStore";
import HomeClient from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const initialStore = readStore();
  return <HomeClient initialStore={initialStore} />;
}
