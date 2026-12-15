import JamileRagdollFooter from "../components/JamileRagdollFooter";
import GaleriaHero from "./_components/GaleriaHero";
import GaleriaNav from "./_components/GaleriaNav";

export default function GaleriaPage() {
  return (
    <>
      <GaleriaNav />
      <main>
        <GaleriaHero />
        <JamileRagdollFooter />
      </main>
    </>
  );
}
