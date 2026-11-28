import { z } from 'zod';

/**
 * The communication book: a two-way notebook for each child between the
 * school and home. Staff write school notes (to one child, or the same note
 * to a whole class); parents write home notes. The other side signs a note
 * when they have read it, so both can see it was seen.
 */

export const COMM_BOOK_MAX_LENGTH = 1500;
/** A note can be deleted by its author until the other side has read it, and only within this time. */
export const COMM_BOOK_DELETE_HOURS = 24;
export const COMM_BOOK_PAGE = 40;

export const COMM_BOOK_SIDES = ['SCHOOL', 'HOME'] as const;
export type CommBookSide = (typeof COMM_BOOK_SIDES)[number];

export const commBookNoteSchema = z.object({
  body: z
    .string()
    .trim()
    .min(2, 'Write a note first')
    .max(COMM_BOOK_MAX_LENGTH, `Keep a note under ${COMM_BOOK_MAX_LENGTH.toLocaleString('en-NG')} characters`),
});
export type CommBookNoteInput = z.infer<typeof commBookNoteSchema>;

export const commBookPageQuerySchema = z.object({
  /** Entries written before this entry (for "Show older"). */
  before: z.string().min(1).max(40).optional(),
});

export interface CommBookEntryRow {
  id: string;
  side: CommBookSide;
  authorName: string;
  /** "Class teacher", "Mathematics teacher", "Mother"… */
  authorRole: string | null;
  body: string;
  createdAt: string;
  /** Sent to the whole class. */
  classNote: boolean;
  /** When the other side read it (a parent signed a school note, or staff opened a parent's note). */
  seenAt: string | null;
  seenByName: string | null;
  mine: boolean;
  canDelete: boolean;
}

export interface CommBookThread {
  student: { id: string; name: string; firstName: string; className: string | null };
  entries: CommBookEntryRow[];
  /** More, older entries exist. */
  hasMore: boolean;
}

/** Staff: a class they can write to, with what is waiting. */
export interface CommBookClass {
  classArmId: string;
  label: string;
  /** The signed-in member of staff is its class teacher. */
  lead: boolean;
  students: number;
  /** Parents' notes not yet read by the school. */
  unreadFromHome: number;
}

export interface CommBookStudentRow {
  id: string;
  name: string;
  admissionNumber: string;
  lastAt: string | null;
  lastSide: CommBookSide | null;
  lastSnippet: string | null;
  unreadFromHome: number;
  /** School notes the family has not signed yet. */
  unsigned: number;
  /** Linked parents who can sign in (a note reaches nobody without one). */
  parentAccounts: number;
}

export interface CommBookClassView {
  classArmId: string;
  label: string;
  students: CommBookStudentRow[];
}

export interface CommBookClassNoteResult {
  /** Books the note was written in (active students in the class). */
  students: number;
  /** Parents told about it (signed-in accounts that have accepted the privacy notice where required). */
  parentsNotified: number;
}

export interface CommBookPostResult {
  entry: CommBookEntryRow;
  notified: number;
}
