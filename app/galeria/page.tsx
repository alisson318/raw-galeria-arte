import Header from "../components/Header";
import Hero from "../components/Hero";
import PaperBurnTransition from "../components/PaperBurnTransition";
import {
  DynamicGaleriaHero,
  DynamicJamileRagdollFooter,
} from "./_components/GaleriaDynamicSections";
import GaleriaEspaco from "./_components/GaleriaEspaco";
import GaleriaFundadoraHero from "./_components/GaleriaFundadoraHero";
import GaleriaManifesto from "./_components/GaleriaManifesto";
import GaleriaPilaresScroll from "./_components/GaleriaPilaresScroll";
import GaleriaProjetos from "./_components/GaleriaProjetos";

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
        <DynamicGaleriaHero />
        <PaperBurnTransition
          overlay={<GaleriaFundadoraHero />}
          paperColor="#F4F3EF"
          overlayTone="light"
          underlayTone="light"
          holdLength={1.5}
          interactiveOverlay
        >
          <GaleriaProjetos />
        </PaperBurnTransition>
        <GaleriaEspaco />
        <div data-nav-tone="dark">
          <DynamicJamileRagdollFooter />
        </div>
      </main>
    </>
  );
}
