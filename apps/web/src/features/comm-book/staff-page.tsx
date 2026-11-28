import { COMM_BOOK_MAX_LENGTH, type CommBookStudentRow } from '@aischool/shared';
import { BookOpenText, Home, School, UserX, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Page, PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { EmptyState, ErrorState } from '@/components/ui/empty-state';
import { SearchInput } from '@/components/ui/search-input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { formatRelative } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useBookClass, useBookClasses, useBookThread, useClassNote, useMarkRead } from './api';
import { BookThread } from './book-thread';

/**
 * Staff: the communication books of the classes you lead or teach (every
 * class with commbook.manage). Pick a class, then a child; parents' notes are
 * marked read when you open the child's book.
 */
export default function CommBookStaffPage() {
  const [params, setParams] = useSearchParams();
  const classes = useBookClasses();
  const classId = params.get('class') ?? classes.data?.[0]?.classArmId ?? null;
  const studentId = params.get('student');
  const view = useBookClass(classId);
  const [search, setSearch] = useState('');
  const [classNoteOpen, setClassNoteOpen] = useState(false);

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    setParams(next, { replace: true });
  };

  const students = useMemo(() => {
    const all = view.data?.students ?? [];
    const s = search.trim().toLowerCase();
    const shown = s ? all.filter((x) => x.name.toLowerCase().includes(s) || x.admissionNumber.toLowerCase().includes(s)) : all;
    // Waiting for you first, then the most recent conversations.
    return [...shown].sort((a, b) => b.unreadFromHome - a.unreadFromHome || (b.lastAt ?? '').localeCompare(a.lastAt ?? '') || a.name.localeCompare(b.name));
  }, [view.data, search]);
  const current = view.data?.students.find((s) => s.id === studentId) ?? null;
  const currentClass = classes.data?.find((c) => c.classArmId === classId);

  return (
    <Page className="max-w-6xl">
      <PageHeader
        title="Communication book"
        description="A notebook for each child between you and home. Parents read your notes in their app, sign them and write back."
        actions={
          currentClass && (
            <Button variant="outline" onClick={() => setClassNoteOpen(true)}>
              <Users /> Note to the whole class
            </Button>
          )
        }
      />
      {classes.error && !classes.data ? (
        <ErrorState error={classes.error} onRetry={() => void classes.refetch()} />
      ) : !classes.data ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : classes.data.length === 0 ? (
        <Card className="p-6">
          <EmptyState icon={BookOpenText} title="No classes yet" description="You will see the books of the classes you lead or teach here once you are assigned to a class or a subject in a class." />
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[340px_1fr] [&>*]:min-w-0">
          <Card className="p-3">
            <Select value={classId ?? undefined} onValueChange={(v) => set({ class: v, student: null })}>
              <SelectTrigger aria-label="Class">
                <SelectValue placeholder="Choose a class" />
              </SelectTrigger>
              <SelectContent>
                {classes.data.map((c) => (
                  <SelectItem key={c.classArmId} value={c.classArmId}>
                    {c.label}
                    {c.lead ? ' · your class' : ''}
                    {c.unreadFromHome ? ` · ${c.unreadFromHome} new` : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <SearchInput className="mt-2" value={search} onChange={setSearch} placeholder="Find a child" />
            <div className="mt-2 max-h-[65vh] overflow-y-auto">
              {view.error && !view.data ? (
                <ErrorState error={view.error} onRetry={() => void view.refetch()} />
              ) : !view.data ? (
                <div className="space-y-2 p-1">
                  {Array.from({ length: 6 }, (_, i) => (
                    <Skeleton key={i} className="h-12 rounded-lg" />
                  ))}
                </div>
              ) : students.length === 0 ? (
                <p className="p-3 text-[13px] text-muted-foreground">{search ? 'No child matches.' : 'No students in this class.'}</p>
              ) : (
                <ul className="space-y-1">
                  {students.map((s) => (
                    <StudentLine key={s.id} s={s} active={s.id === studentId} onOpen={() => set({ student: s.id })} />
                  ))}
                </ul>
              )}
            </div>
          </Card>
          <div>
            {studentId ? (
              <StaffBook studentId={studentId} row={current} />
            ) : (
              <Card className="p-6">
                <EmptyState icon={BookOpenText} title="Choose a child" description="Open a child’s book to read what their parents wrote and add a note." />
              </Card>
            )}
          </div>
        </div>
      )}
      {currentClass && <ClassNoteDialog open={classNoteOpen} onOpenChange={setClassNoteOpen} classArmId={currentClass.classArmId} label={currentClass.label} students={currentClass.students} />}
    </Page>
  );
}

function StudentLine({ s, active, onOpen }: { s: CommBookStudentRow; active: boolean; onOpen: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        aria-current={active ? 'true' : undefined}
        className={cn('w-full rounded-lg px-3 py-2 text-left transition-colors hover:bg-muted', active && 'bg-brand-soft hover:bg-brand-soft')}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[13.5px] font-medium">{s.name}</span>
          <span className="flex shrink-0 items-center gap-1">
            {s.unreadFromHome > 0 && <Badge variant="success">{s.unreadFromHome} new</Badge>}
            {s.parentAccounts === 0 && (
              <span title="No parent has an account yet, so notes reach no one" className="text-warning">
                <UserX className="size-3.5" aria-label="No parent account" />
              </span>
            )}
          </span>
        </div>
        <p className="mt-0.5 flex items-center gap-1 truncate text-[12px] text-muted-foreground">
          {s.lastSide === 'HOME' ? <Home className="size-3 shrink-0" aria-hidden /> : s.lastSide === 'SCHOOL' ? <School className="size-3 shrink-0" aria-hidden /> : null}
          <span className="truncate">{s.lastSnippet ? `${s.lastSnippet}` : 'No notes yet'}</span>
          {s.lastAt && <span className="shrink-0">· {formatRelative(s.lastAt)}</span>}
        </p>
      </button>
    </li>
  );
}

function StaffBook({ studentId, row }: { studentId: string; row: CommBookStudentRow | null }) {
  const q = useBookThread('staff', studentId);
  const read = useMarkRead(studentId);
  const student = q.data?.pages[0]?.student;
  const unread = q.data?.pages[0]?.entries.some((e) => e.side === 'HOME' && !e.seenAt);
  // Opening the book reads the parents' notes (once the notes are on screen).
  useEffect(() => {
    if (unread && !read.isPending) read.mutate();
  }, [unread, studentId]);
  if (q.error && !q.data) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  if (!student) return <Skeleton className="h-96 rounded-2xl" />;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
        <h2 className="font-display text-[17px] font-semibold">{student.name}</h2>
        <p className="text-[12.5px] text-muted-foreground">
          {student.className}
          {row && row.parentAccounts === 0 && ' · no parent has an account yet, so notes reach no one'}
        </p>
      </div>
      <BookThread side="staff" studentId={studentId} firstName={student.firstName} />
    </div>
  );
}

function ClassNoteDialog({ open, onOpenChange, classArmId, label, students }: { open: boolean; onOpenChange: (o: boolean) => void; classArmId: string; label: string; students: number }) {
  const [text, setText] = useState('');
  const send = useClassNote(classArmId);
  const body = text.trim();
  const tooLong = text.length > COMM_BOOK_MAX_LENGTH;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Note to the whole of {label}</DialogTitle>
          <DialogDescription>
            The same note goes into all {students} children’s books, and each family is told once. For something about one child, open that child’s book instead.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <Textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} invalid={tooLong} aria-label="Class note" placeholder="e.g. Please send your child with their PE kit tomorrow." />
          <p className={cn('mt-1 text-[12px] text-muted-foreground', tooLong && 'text-danger')}>
            {text.length.toLocaleString('en-NG')} / {COMM_BOOK_MAX_LENGTH.toLocaleString('en-NG')}
          </p>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            disabled={body.length < 2 || tooLong}
            loading={send.isPending}
            onClick={() =>
              send.mutate(body, {
                onSuccess: () => {
                  setText('');
                  onOpenChange(false);
                },
              })
            }
          >
            Send to {students} books
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
