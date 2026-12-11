import { About } from '@/components/sections/About';
import { Contact } from '@/components/sections/Contact';
import { Hero } from '@/components/sections/Hero';
import { Materials } from '@/components/sections/Materials';
import { Models } from '@/components/sections/Models';
import { Process } from '@/components/sections/Process';
import { Projects } from '@/components/sections/Projects';
import { Services } from '@/components/sections/Services';
import { Testimonials } from '@/components/sections/Testimonials';
import { ContactBar } from '@/components/ui/ContactBar';
import { Header } from '@/components/ui/Header';
import './motion.css';

export default function VariantB() {
  return (
    <>
      <Header />
      <main>
        <Hero variant="b" />
        <About />
        <Services />
        <Models variant="b" />
        <Projects />
        <Process />
        <Materials />
        <Testimonials />
        <Contact />
      </main>
      <ContactBar />
    </>
  );
}
