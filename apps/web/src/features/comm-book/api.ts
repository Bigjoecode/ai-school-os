import type { CommBookClass, CommBookClassNoteResult, CommBookClassView, CommBookEntryRow, CommBookPostResult, CommBookThread } from '@aischool/shared';
import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, errorMessage } from '@/lib/api';
import { useCan } from '@/lib/auth-store';
import { queryClient } from '@/lib/query-client';

/** Who is looking: staff open books through /comm-book/students, parents through /comm-book/family. */
export type BookSide = 'staff' | 'family';

export const cbk = {
  all: ['comm-book'] as const,
  classes: ['comm-book', 'classes'] as const,
  classView: (id: string) => ['comm-book', 'class', id] as const,
  thread: (side: BookSide, studentId: string) => ['comm-book', 'thread', side, studentId] as const,
};

const threadPath = (side: BookSide, studentId: string) => (side === 'staff' ? `/comm-book/students/${studentId}` : `/comm-book/family/${studentId}`);

export function useBookClasses() {
  const can = useCan('commbook.write');
  return useQuery({ queryKey: cbk.classes, queryFn: ({ signal }) => api.get<CommBookClass[]>('/comm-book/classes', undefined, signal), enabled: can });
}

export function useBookClass(id: string | null) {
  return useQuery({ queryKey: cbk.classView(id ?? ''), queryFn: ({ signal }) => api.get<CommBookClassView>(`/comm-book/classes/${id}`, undefined, signal), enabled: !!id });
}

/** A child's book, newest first, with "Show older". */
export function useBookThread(side: BookSide, studentId: string | null) {
  return useInfiniteQuery({
    queryKey: cbk.thread(side, studentId ?? ''),
    queryFn: ({ pageParam, signal }) => api.get<CommBookThread>(threadPath(side, studentId!), pageParam ? { before: pageParam } : undefined, signal),
    initialPageParam: '' as string,
    getNextPageParam: (last) => (last.hasMore ? last.entries[last.entries.length - 1]?.id : undefined),
    enabled: !!studentId,
  });
}

const refresh = (side: BookSide, studentId: string) => {
  void queryClient.invalidateQueries({ queryKey: cbk.thread(side, studentId) });
  if (side === 'staff') {
    void queryClient.invalidateQueries({ queryKey: ['comm-book', 'class'] });
    void queryClient.invalidateQueries({ queryKey: cbk.classes });
  }
};

export function useWriteNote(side: BookSide, studentId: string) {
  return useMutation({
    mutationFn: (body: string) => api.post<CommBookPostResult>(`${threadPath(side, studentId)}/notes`, { body }),
    onSuccess: () => refresh(side, studentId),
    onError: (e) => toast.error(errorMessage(e)),
  });
}

export function useClassNote(classArmId: string) {
  return useMutation({
    mutationFn: (body: string) => api.post<CommBookClassNoteResult>(`/comm-book/classes/${classArmId}/notes`, { body }),
    onSuccess: (r) => {
      toast.success(`Written in ${r.students} books. ${r.parentsNotified ? `${r.parentsNotified} parent${r.parentsNotified === 1 ? '' : 's'} told.` : 'No parent has signed in yet to be told.'}`);
      void queryClient.invalidateQueries({ queryKey: cbk.all });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
}

/** Staff opened a child's book: the parents' notes are read. */
export function useMarkRead(studentId: string) {
  return useMutation({
    mutationFn: () => api.post<{ read: number }>(`/comm-book/students/${studentId}/read`),
    onSuccess: (r) => {
      if (r.read) refresh('staff', studentId);
    },
  });
}

export function useSignNote(studentId: string) {
  return useMutation({
    mutationFn: (entryId: string) => api.post<CommBookEntryRow>(`/comm-book/entries/${entryId}/sign`),
    onSuccess: () => refresh('family', studentId),
    onError: (e) => toast.error(errorMessage(e)),
  });
}

export function useDeleteNote(side: BookSide, studentId: string) {
  return useMutation({
    mutationFn: (entryId: string) => api.delete(`/comm-book/entries/${entryId}`),
    onSuccess: () => {
      toast.success('Note deleted');
      refresh(side, studentId);
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
}
