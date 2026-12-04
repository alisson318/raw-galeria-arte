import RawRibbonIntro from "./components/RawRibbonIntro";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Manifesto from "./components/Manifesto";
// import StickyStory from "./components/StickyStory";
import RawStoryScroll from "./components/RawStoryScroll";
import FounderPaintTransition from "./components/FounderPaintTransition";
import PrimeiroOlhar from "./components/PrimeiroOlhar";
import Acervo from "./components/Acervo";
import JamileRagdollFooter from "./components/JamileRagdollFooter";

export default function Home() {
  return (
    <main>
      <RawRibbonIntro />
      <Header />
      <Hero />
      <Manifesto />
      {/* <StickyStory /> */}
      <RawStoryScroll />
      <FounderPaintTransition />
      <PrimeiroOlhar />
      <Acervo />
      <JamileRagdollFooter />
    </main>
  );
}
