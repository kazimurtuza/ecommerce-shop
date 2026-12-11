import CategoryBar from "@/components/layout/CategoryBar";
import PromoBanner from "@/components/layout/PromoBanner";
import OfferSection from "@/components/offer/OfferSection";
import HomeProductSections from "@/components/product/HomeProductSections";
import { getHomeSections } from "@/services/home-section.service";

export default async function HomePage() {
  const sections = await getHomeSections();

  return (
    <div className="flex min-h-screen flex-col justify-between bg-slate-50 text-slate-900">
      <CategoryBar />
      <PromoBanner />
      <OfferSection />
      <HomeProductSections sections={sections} />
    </div>
  );
}
