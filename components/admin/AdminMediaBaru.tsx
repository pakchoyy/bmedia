"use client";

import { useRouter } from "next/navigation";
import AdminMediaForm from "./AdminMediaForm";

export default function AdminMediaBaru() {
  const router = useRouter();
  const keDaftar = () => router.push("/admin/media");
  return <AdminMediaForm onSaved={keDaftar} onCancel={keDaftar} />;
}
