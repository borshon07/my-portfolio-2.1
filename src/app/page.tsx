import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Projects from "@/components/sections/Projects";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <main className="flex-1 flex flex-col w-full">
      <div className="relative">
        <div
          aria-hidden
          className="hero-veil absolute inset-0 pointer-events-none"
        />
        <Hero />
      </div>

      <div className="town-veil">
        <About />
        <Skills />
        <Projects />
        <Contact />
      </div>
    </main>
  );
}