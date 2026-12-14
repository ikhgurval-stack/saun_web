import { ExplodedView } from '@/components/three/ExplodedView';
import { RoomDrawing } from '@/components/three/RoomDrawing';
import { RoomStory } from '@/components/three/RoomStory';
import { SaunaDrawing } from '@/components/three/SaunaDrawing';
import { ContactButtons } from '@/components/ui/ContactButtons';
import { Container } from '@/components/ui/Container';
import { ExampleTag } from '@/components/ui/ExampleTag';
import { diameter, nbsp, pieces, size } from '@/components/ui/format';
import { hero } from '@/data/company';
import { roomLayout } from '@/data/roomLayout';
import { rooms } from '@/data/rooms';
import { construction, saunas, staveCount, type Sauna } from '@/data/saunas';
import { site } from '@/data/site';

type Props = {
  variant: 'a' | 'b' | 'c';
};

type Layer = keyof typeof site.layers;

/**
 * Davharga buriin tailbart zagvariin bodit hemjeeg ogogdloos bichne (jishee: "Hush, 42 × 90 mm, 77 sh").
 */
function layerDetails(sauna: Sauna): Record<Layer, string> {
  const { labels, specs, units, heaters } = site;
  const door = `${specs.door} ${size(sauna.door.width, sauna.door.height)}${sauna.door.glass ? `, ${labels.glass}` : ''}`;
  return {
    staves: `${sauna.wood}, ${size(sauna.staveThickness, sauna.staveWidth)}, ${pieces(staveCount(sauna))}`,
    bands: `${pieces(sauna.bandCount)}, ${size(construction.bandWidth, construction.bandThickness)}`,
    walls: sauna.window ? `${door}; ${specs.window} ${size(sauna.window.width, sauna.window.height)}` : door,
    benches: `${specs.benches} ${sauna.benchHeights.join(' / ')}${nbsp}${units.mm}`,
    heater: sauna.chimney
      ? `${heaters[sauna.heater]}; ${specs.chimney} ${diameter(sauna.chimney.diameter)}`
      : heaters[sauna.heater],
  };
}

/**
 * A-giin zadrah 3D davhargiin jagsaalttaigaa. Zagvariig hero.model-oos avna; iim zagvar baihgui bol build zogsono.
 */
function HeroModel() {
  const sauna = saunas.find((item) => item.id === hero.model);
  if (!sauna) {
    throw new Error(`hero.model "${hero.model}" is not a model in data/saunas.ts`);
  }
  const details = layerDetails(sauna);
  const legend = (
    <>
      <div className="flex items-baseline justify-between gap-4">
        <p className="type-h3">{sauna.name}</p>
        {sauna.example && <ExampleTag />}
      </div>
      <ol className="mt-4 border-b border-line">
        {(Object.keys(site.layers) as Layer[]).map((layer, i) => (
          <li
            key={layer}
            className="flex items-baseline gap-4 border-t border-line py-2 transition-opacity duration-300 motion-reduce:transition-none"
          >
            <span className="type-label text-muted">{String(i + 1).padStart(2, '0')}</span>
            <div>
              <p className="type-small">{site.layers[layer]}</p>
              <p className="type-small font-mono text-muted">{details[layer]}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  );

  return (
    <div className="mt-12 md:mt-16">
      <ExplodedView sauna={sauna} legend={legend}>
        <SaunaDrawing sauna={sauna} />
      </ExplodedView>
    </div>
  );
}

/**
 * B, C-giin ugsraltiin 3D, alham buriin tailbartai (B-d zurag ch). Tailbariin bichveriig site.story-oos avch {width}
 * met temdgiig oroonii ogogdloos boglono; hero.room-d zaasan oroo esvel temdgiin utga baihgui bol build zogsono.
 */
function HeroRoom({ variant }: { variant: 'b' | 'c' }) {
  const room = rooms.find((item) => item.id === hero.room);
  if (!room) {
    throw new Error(`hero.room "${hero.room}" is not a room in data/rooms.ts`);
  }
  const layout = roomLayout(room);
  const values: Record<string, string | number> = {
    width: room.width,
    depth: room.depth,
    height: room.height,
    frame: room.layers.frame,
    insulation: room.layers.insulation,
    airGap: room.layers.airGap,
    lining: room.layers.lining,
    board: room.liningBoardWidth,
    boards: layout.boards.length,
    tiers: room.tiers.length,
    kw: room.heater.kw,
    heater: site.heaters[room.heater.type].toLowerCase(),
    door: site.story.doors[room.door.glass ? 'glass' : 'wood'],
  };
  const captions = site.story.beats.map((beat) => ({
    title: beat.title,
    text: beat.text.replace(/\{(\w+)\}/g, (_, key: string) => {
      if (!(key in values)) {
        throw new Error(`site.story: "${beat.id}" uses {${key}}, which the room data does not provide`);
      }
      return String(values[key]);
    }),
    photo: beat.photo,
  }));
  const skipTo = variant === 'b' ? site.sections.process.id : site.sections.about.id;

  return (
    <div className="mt-12 md:mt-16">
      <RoomStory variant={variant} room={room} captions={captions} skipTo={skipTo}>
        <RoomDrawing room={room} />
      </RoomStory>
    </div>
  );
}

/**
 * Nuur heseg: garchig, tovch, door ni huvilbariin durslel (A: zadrah torhon saun, B: delgets duuren ugsraltiin 3D,
 * C: ugsraltiin 3D). B-giin 3D Container-ees gadna tul delgetsiin hoyor zahad hurne.
 */
export function Hero({ variant }: Props) {
  return (
    <section className="py-16 md:py-24">
      <Container>
        <div className="grid-site">
          <div data-intro className="col-span-4 flex flex-col items-start gap-4 md:col-span-9 lg:col-span-8">
            {hero.example && <ExampleTag />}
            <h1 className="type-display">{hero.title}</h1>
            <p className="type-lead text-muted">{hero.text}</p>
            <div className="mt-4 flex flex-wrap gap-4">
              <ContactButtons />
            </div>
          </div>
        </div>
        {variant === 'a' && <HeroModel />}
        {variant === 'c' && <HeroRoom variant="c" />}
      </Container>
      {variant === 'b' && <HeroRoom variant="b" />}
    </section>
  );
}
