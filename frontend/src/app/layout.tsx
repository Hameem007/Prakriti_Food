import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/store";
import { Shell } from "@/components/shell";
export const metadata: Metadata = {
  title: { default: "Prakriti প্রকৃতি — খাঁটি প্রাকৃতিক খাবার | Natural Food Bangladesh", template: "%s | Prakriti প্রকৃতি" },
  description: "ল্যাব-পরীক্ষিত খাঁটি মধু, ঘি, গুড়, খেজুর, সুপার ফুড ও ফ্রি হাকিম পরামর্শ। সারাদেশে ক্যাশ অন ডেলিভারি।",
  openGraph: { title: "Prakriti প্রকৃতি", description: "Nature, as it was meant to be.", images: ["/images/hero/hero-1.jpg"] },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="bn"><body><StoreProvider><Shell>{children}</Shell></StoreProvider></body></html>;
}
