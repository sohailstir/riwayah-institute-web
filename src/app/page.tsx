import type { Metadata } from "next";
import { AcademicFaculties } from "@/components/home/AcademicFaculties";
import { AdmissionsFlow } from "@/components/home/AdmissionsFlow";
import { ConservatorySection } from "@/components/home/ConservatorySection";
import { Hero } from "@/components/home/Hero";
import { LeadershipShowcase } from "@/components/home/LeadershipShowcase";
import { Pillars } from "@/components/home/Pillars";
import { getContactLinks, getPublicBrand } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const brand = getPublicBrand();
  const contact = getContactLinks();

  return (
    <>
      <Hero brand={brand} />
      <Pillars />
      <ConservatorySection />
      <AcademicFaculties />
      <LeadershipShowcase />
      <AdmissionsFlow contact={contact} />
    </>
  );
}
