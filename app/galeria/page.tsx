import Header from "../components/Header";
import Hero from "../components/Hero";
import JamileRagdollFooter from "../components/JamileRagdollFooter";
import PaperBurnTransition from "../components/PaperBurnTransition";
import GaleriaFundadoraHero from "./_components/GaleriaFundadoraHero";
import GaleriaHero from "./_components/GaleriaHero";
import GaleriaManifesto from "./_components/GaleriaManifesto";
import GaleriaPilaresScroll from "./_components/GaleriaPilaresScroll";
import GaleriaProjetos from "./_components/GaleriaProjetos";
import GaleriaTunelCitacao from "./_components/GaleriaTunelCitacao";

export default function GaleriaPage() {
  return (
    <>
      <Header />
      <main>
        <PaperBurnTransition overlay={<Hero />} underlayTone="light">
          <GaleriaManifesto part="thesis" />
        </PaperBurnTransition>
        <GaleriaPilaresScroll />
        <GaleriaManifesto part="editorial" />
        <GaleriaTunelCitacao />
        <GaleriaFundadoraHero />
        <GaleriaHero />
        <GaleriaProjetos />
        <div data-nav-tone="dark">
          <JamileRagdollFooter />
        </div>
      </main>
    </>
  );
}
