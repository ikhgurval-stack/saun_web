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

export default function VariantA() {
  return (
    <>
      <Header />
      <main>
        <Hero variant="a" />
        <About />
        <Services />
        <Models variant="a" />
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
