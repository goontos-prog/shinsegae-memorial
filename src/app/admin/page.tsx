import React from "react";
import { readStore } from "@/lib/serverStore";
import AdminClient from "@/components/AdminClient";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  const initialStore = readStore();
  return <AdminClient initialStore={initialStore} />;
}
