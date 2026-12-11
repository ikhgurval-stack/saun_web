import { site } from '@/data/site';

export function ExampleTag() {
  return (
    <span className="type-label shrink-0 rounded-xs bg-line px-2 text-ink">{site.labels.example}</span>
  );
}
