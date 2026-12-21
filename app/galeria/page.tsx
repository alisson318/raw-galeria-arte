import Header from "../components/Header";
import JamileRagdollFooter from "../components/JamileRagdollFooter";
import GaleriaHero from "./_components/GaleriaHero";
import GaleriaManifesto from "./_components/GaleriaManifesto";

export default function GaleriaPage() {
  return (
    <>
      <Header />
      <main>
        <GaleriaHero />
        <GaleriaManifesto />
        <div data-nav-tone="dark">
          <JamileRagdollFooter />
        </div>
      </main>
    </>
  );
}
