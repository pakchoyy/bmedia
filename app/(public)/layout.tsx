import Navbar from "@/components/Navbar";
import { SheetProvider } from "@/components/DetailSheet";
import Footer from "@/components/Footer";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1"><SheetProvider>{children}</SheetProvider></main>
      <Footer />
    </div>
  );
}
