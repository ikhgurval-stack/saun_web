import { site } from '@/data/site';

/**
 * Zurag ireh hurtel zagalmai temdeg haruulna: tehnikiin zurgand "end zurag orno" gesen ulamjlalt temdeg.
 */
export function PhotoPlaceholder() {
  return (
    <>
      <svg
        aria-hidden="true"
        className="absolute inset-0 size-full text-ink/15"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <path d="M0 0L100 100M100 0L0 100" stroke="currentColor" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <span className="type-label bg-wood px-2">{site.labels.photo}</span>
      </div>
    </>
  );
}
