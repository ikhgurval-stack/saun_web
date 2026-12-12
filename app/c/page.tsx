import { About } from '@/components/sections/About';
import { Contact } from '@/components/sections/Contact';
import { Hero } from '@/components/sections/Hero';
import { Materials } from '@/components/sections/Materials';
import { Process } from '@/components/sections/Process';
import { Projects } from '@/components/sections/Projects';
import { Services } from '@/components/sections/Services';
import { Testimonials } from '@/components/sections/Testimonials';
import { ContactBar } from '@/components/ui/ContactBar';
import { Header } from '@/components/ui/Header';
import '../b/motion.css';

export default function VariantC() {
  return (
    <>
      <Header />
      <main>
        <Hero variant="c" />
        <About />
        <Services />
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
