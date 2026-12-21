import Header from "../components/Header";
import JamileRagdollFooter from "../components/JamileRagdollFooter";
import GaleriaArtistas from "./_components/GaleriaArtistas";
import GaleriaEspaco from "./_components/GaleriaEspaco";
import GaleriaHero from "./_components/GaleriaHero";
import GaleriaManifesto from "./_components/GaleriaManifesto";
import GaleriaProjetos from "./_components/GaleriaProjetos";

export default function GaleriaPage() {
  return (
    <>
      <Header />
      <main>
        <GaleriaHero />
        <GaleriaManifesto />
        <GaleriaEspaco />
        <GaleriaArtistas />
        <GaleriaProjetos />
        <div data-nav-tone="dark">
          <JamileRagdollFooter />
        </div>
      </main>
    </>
  );
}
