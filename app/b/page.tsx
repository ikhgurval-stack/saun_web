import { About } from '@/components/sections/About';
import { Contact } from '@/components/sections/Contact';
import { Hero } from '@/components/sections/Hero';
import { Process } from '@/components/sections/Process';
import { Projects } from '@/components/sections/Projects';
import { ContactBar } from '@/components/ui/ContactBar';
import { Header } from '@/components/ui/Header';
import './motion.css';

export default function VariantB() {
  return (
    <>
      <Header />
      <main>
        <Hero variant="b" />
        <Process />
        <About />
        <Projects />
        <Contact />
      </main>
      <ContactBar />
    </>
  );
}
