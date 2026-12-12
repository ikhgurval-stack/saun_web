import { ModelViewer } from '@/components/three/ModelViewer';
import { SaunaDrawing } from '@/components/three/SaunaDrawing';
import { ExampleTag } from '@/components/ui/ExampleTag';
import { diameter, mm, nbsp, pieces, size } from '@/components/ui/format';
import { Section } from '@/components/ui/Section';
import { saunas, staveCount, type Sauna } from '@/data/saunas';
import { site } from '@/data/site';

const { labels, specs, units, heaters } = site;

function rows(sauna: Sauna): [string, string][] {
  const door = size(sauna.door.width, sauna.door.height);
  return [
    [specs.outerDiameter, diameter(sauna.outerDiameter)],
    [specs.length, mm(sauna.length)],
    [specs.stave, size(sauna.staveThickness, sauna.staveWidth)],
    [specs.staveCount, pieces(staveCount(sauna))],
    [specs.bands, pieces(sauna.bandCount)],
    [specs.door, sauna.door.glass ? `${door}, ${labels.glass}` : door],
    [specs.window, sauna.window ? size(sauna.window.width, sauna.window.height) : labels.none],
    [specs.benches, `${sauna.benchHeights.join(' / ')}${nbsp}${units.mm}`],
    [specs.heater, heaters[sauna.heater]],
    [specs.chimney, sauna.chimney ? diameter(sauna.chimney.diameter) : labels.none],
    [specs.porch, sauna.porchLength > 0 ? mm(sauna.porchLength) : labels.none],
    [specs.wood, sauna.wood],
  ];
}

type Props = {
  variant: 'a' | 'b';
};

/**
 * Zagvar buriin kartand tehnikiin uzuuleltiin husnegt; subgrid tul utgiin bagana saitiin grid-tei zeregtsene.
 * B-d husnegtiin deer jijig 3D haragdana.
 */
export function Models({ variant }: Props) {
  return (
    <Section {...site.sections.models}>
      <ul className="grid-site gap-y-12">
        {saunas.map((sauna) => (
          <li key={sauna.id} data-reveal className="col-span-4 grid grid-cols-subgrid md:col-span-6 lg:col-span-4">
            {variant === 'b' && (
              <div className="col-span-full mb-6">
                <ModelViewer sauna={sauna}>
                  <SaunaDrawing sauna={sauna} />
                </ModelViewer>
              </div>
            )}
            <div className="col-span-full flex items-baseline justify-between gap-4">
              <h3 className="type-h3">{sauna.name}</h3>
              {sauna.example && <ExampleTag />}
            </div>
            <dl className="col-span-full mt-4 grid grid-cols-subgrid border-b border-line">
              {rows(sauna).map(([label, value]) => (
                <div key={label} className="col-span-full grid grid-cols-subgrid border-t border-line py-2">
                  <dt className="type-small col-span-2 text-muted md:col-span-3 lg:col-span-2">{label}</dt>
                  <dd className="type-small col-span-2 font-mono md:col-span-3 lg:col-span-2">{value}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </Section>
  );
}
