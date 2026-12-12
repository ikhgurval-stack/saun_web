import { ContactButtons } from './ContactButtons';

/**
 * Utsan deer dood tald behlegdsen Zalgah / Messenger mor. Ondriinhoo hemjeetei hooson zai nemdeg tul
 * huudasnii togsgoliig halhlahgui.
 */
export function ContactBar() {
  return (
    <>
      <div aria-hidden="true" className="h-16 md:hidden" />
      <div className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-2 gap-2 border-t border-line bg-paper p-2 md:hidden">
        <ContactButtons />
      </div>
    </>
  );
}
