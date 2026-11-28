import { BookThread } from '../comm-book/book-thread';
import { PortalShell } from './ui';

/** "Communication book": notes between the school and home about one child (parents only). */
export default function PortalBookPage() {
  return (
    <PortalShell
      section="book"
      title={({ child }) => `${child.firstName}’s communication book`}
      description={({ child }) => `Notes from ${child.firstName}’s teachers and from you. Tap “I’ve read this” so the school knows you saw a note.`}
    >
      {({ child }) => <BookThread side="family" studentId={child.id} firstName={child.firstName} />}
    </PortalShell>
  );
}
