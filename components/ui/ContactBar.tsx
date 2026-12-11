import { ContactButtons } from './ContactButtons';

export function ContactBar() {
  return (
    <>
      {/* Reserves the bar's height so the fixed bar never covers the end of the page. */}
      <div aria-hidden="true" className="h-16 md:hidden" />
      <div className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-2 gap-2 border-t border-line bg-paper p-2 md:hidden">
        <ContactButtons />
      </div>
    </>
  );
}
