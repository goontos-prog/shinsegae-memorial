import React from "react";
import { readStore } from "@/lib/serverStore";
import MemorialClient from "@/components/MemorialClient";

export const dynamic = "force-dynamic";

export default function MemorialPage() {
  const initialStore = readStore();
  return <MemorialClient initialStore={initialStore} />;
}
