import { company, phoneHref } from '@/data/company';
import { site } from '@/data/site';
import { Button } from './Button';

export function ContactButtons() {
  return (
    <>
      <Button href={phoneHref}>{site.labels.call}</Button>
      <Button href={company.messenger} variant="secondary">
        {site.labels.messenger}
      </Button>
    </>
  );
}
