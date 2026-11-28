import { COMM_BOOK_MAX_LENGTH, type CommBookEntryRow } from '@aischool/shared';
import { BookOpenText, Check, CheckCheck, Home, School, Send, Trash2, Users } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState, ErrorState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { schoolDateTime } from '../finance/ui';
import { cn } from '@/lib/utils';
import { type BookSide, useBookThread, useDeleteNote, useSignNote, useWriteNote } from './api';

/**
 * One child's communication book, for staff ("school" side) or a parent
 * ("home" side): a note box on top, then the notes newest first.
 */
export function BookThread({ side, studentId, firstName }: { side: BookSide; studentId: string; firstName: string }) {
  const q = useBookThread(side, studentId);
  const entries = q.data?.pages.flatMap((p) => p.entries) ?? [];
  const sign = useSignNote(studentId);
  const del = useDeleteNote(side, studentId);
  const [deleting, setDeleting] = useState<CommBookEntryRow | null>(null);

  return (
    <div className="space-y-4">
      <Composer side={side} studentId={studentId} firstName={firstName} />
      {q.error && !q.data ? (
        <ErrorState error={q.error} onRetry={() => void q.refetch()} />
      ) : !q.data ? (
        <div className="space-y-3">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      ) : entries.length === 0 ? (
        <Card className="p-4">
          <EmptyState
            compact
            icon={BookOpenText}
            title="Nothing written yet"
            description={side === 'staff' ? `Notes you write here reach ${firstName}’s parents in their app.` : `Notes from ${firstName}’s teachers appear here, and you can write back.`}
          />
        </Card>
      ) : (
        <ol className="space-y-3" aria-label="Notes, newest first">
          {entries.map((e) => (
            <Note
              key={e.id}
              e={e}
              viewer={side}
              onSign={side === 'family' && e.side === 'SCHOOL' && !e.seenAt ? () => sign.mutate(e.id) : undefined}
              signing={sign.isPending && sign.variables === e.id}
              onDelete={e.canDelete ? () => setDeleting(e) : undefined}
            />
          ))}
        </ol>
      )}
      {q.hasNextPage && (
        <div className="text-center">
          <Button variant="outline" size="sm" onClick={() => void q.fetchNextPage()} loading={q.isFetchingNextPage}>
            Show older notes
          </Button>
        </div>
      )}
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this note?"
        description="It is removed from the book. You can only do this until it has been read."
        confirmLabel="Delete note"
        loading={del.isPending}
        onConfirm={() => deleting && del.mutate(deleting.id, { onSettled: () => setDeleting(null) })}
      />
    </div>
  );
}

function Composer({ side, studentId, firstName }: { side: BookSide; studentId: string; firstName: string }) {
  const [text, setText] = useState('');
  const write = useWriteNote(side, studentId);
  const body = text.trim();
  const tooLong = text.length > COMM_BOOK_MAX_LENGTH;
  const submit = () => {
    if (body.length < 2 || tooLong) return;
    write.mutate(body, { onSuccess: () => setText('') });
  };
  return (
    <Card className="p-4">
      <label htmlFor={`cb-note-${studentId}`} className="mb-2 block text-[13px] font-medium">
        {side === 'staff' ? `Write to ${firstName}’s parents` : `Write to ${firstName}’s teacher`}
      </label>
      <Textarea
        id={`cb-note-${studentId}`}
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        invalid={tooLong}
        placeholder={side === 'staff' ? 'e.g. Chidi did very well in today’s spelling test.' : 'e.g. Ada was unwell last night, so she may be tired today.'}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submit();
        }}
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p className={cn('text-[12px] text-muted-foreground', tooLong && 'text-danger')}>
          {text.length.toLocaleString('en-NG')} / {COMM_BOOK_MAX_LENGTH.toLocaleString('en-NG')}
          {side === 'staff' ? ' · Parents are told in their app' : ' · Your child’s class teacher is told'}
        </p>
        <Button size="sm" onClick={submit} disabled={body.length < 2 || tooLong} loading={write.isPending}>
          <Send /> Add to the book
        </Button>
      </div>
    </Card>
  );
}

function Note({ e, viewer, onSign, signing, onDelete }: { e: CommBookEntryRow; viewer: BookSide; onSign?: () => void; signing?: boolean; onDelete?: () => void }) {
  const fromSchool = e.side === 'SCHOOL';
  const Icon = fromSchool ? School : Home;
  return (
    <li>
      <Card className={cn('p-4', fromSchool ? 'border-l-4 border-l-brand' : 'border-l-4 border-l-success')}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className={cn('grid size-8 shrink-0 place-items-center rounded-full', fromSchool ? 'bg-brand-soft text-brand' : 'bg-success-soft text-success')}>
              <Icon className="size-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13.5px] font-semibold">
                {e.mine ? 'You' : e.authorName}
                {e.authorRole && <span className="font-normal text-muted-foreground"> · {e.authorRole}</span>}
              </p>
              <p className="text-[12px] text-muted-foreground">
                {fromSchool ? 'From school' : 'From home'} · {schoolDateTime(e.createdAt)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {e.classNote && (
              <Badge variant="outline">
                <Users className="size-3" /> Whole class
              </Badge>
            )}
            {onDelete && (
              <Button variant="ghost" size="icon-sm" aria-label="Delete this note" onClick={onDelete}>
                <Trash2 />
              </Button>
            )}
          </div>
        </div>
        <p className="mt-3 whitespace-pre-wrap break-words text-[14px] leading-relaxed">{e.body}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px]">
          {e.seenAt ? (
            <span className="inline-flex items-center gap-1 text-success">
              <CheckCheck className="size-3.5" aria-hidden />
              {fromSchool ? `Signed by ${viewer === 'family' && e.seenByName ? e.seenByName : (e.seenByName ?? 'a parent')}` : `Read by ${viewer === 'family' ? 'the school' : (e.seenByName ?? 'the school')}`} · {schoolDateTime(e.seenAt)}
            </span>
          ) : onSign ? (
            <Button size="sm" variant="outline" onClick={onSign} loading={signing}>
              <Check /> I’ve read this
            </Button>
          ) : (
            <span className="text-muted-foreground">{fromSchool ? 'Not signed yet' : 'Not read yet'}</span>
          )}
        </div>
      </Card>
    </li>
  );
}
