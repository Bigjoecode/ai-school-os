import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import {
  COMM_BOOK_DELETE_HOURS,
  COMM_BOOK_PAGE,
  DEFAULT_DATA_PROTECTION_SETTINGS,
  PRIVACY_NOTICE_VERSION,
  type CommBookClass,
  type CommBookClassNoteResult,
  type CommBookClassView,
  type CommBookEntryRow,
  type CommBookPostResult,
  type CommBookSide,
  type CommBookStudentRow,
  type CommBookThread,
} from '@aischool/shared';
import { randomUUID } from 'node:crypto';
import type { CommBookEntry, Prisma } from '../generated/prisma/client';
import { ChannelsService } from '../comms/channels.service';
import { fullName } from '../common/format';
import { currentContext, currentTenantId } from '../common/request-context';
import { PrismaService } from '../prisma/prisma.service';

type Who =
  | { side: 'SCHOOL'; userId: string; staffId: string | null; name: string; manage: boolean; arms: Set<string>; lead: Set<string> }
  | { side: 'HOME'; userId: string; children: Map<string, { guardianName: string; relationship: string }> };

const armLabel = (a: { name: string; classLevel: { name: string } }) => `${a.classLevel.name} ${a.name}`.trim();
const snippet = (s: string) => (s.length > 90 ? `${s.slice(0, 88).trimEnd()}…` : s);

/**
 * The communication book. Staff reach the books of the classes they lead or
 * teach (everyone's with commbook.manage); parents reach only their own
 * children's. Students never see it. Parents held at the school's consent step
 * are stopped before this by the auth guard and are never notified.
 */
@Injectable()
export class CommBookService {
  private readonly logger = new Logger(CommBookService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly channels: ChannelsService,
  ) {}

  // ------------------------------------------------------------ who is asking

  private async staff(): Promise<Extract<Who, { side: 'SCHOOL' }>> {
    const ctx = currentContext();
    const userId = ctx.userId;
    if (!userId) throw new ForbiddenException('Sign in first');
    const manage = ctx.permissions.has('commbook.manage');
    const me = await this.prisma.db.staff.findFirst({
      where: { userId, exitedOn: null },
      select: { id: true, firstName: true, lastName: true, classesLed: { select: { id: true } }, classSubjects: { select: { classArmId: true } } },
    });
    const lead = new Set((me?.classesLed ?? []).map((c) => c.id));
    const arms = new Set([...lead, ...(me?.classSubjects ?? []).map((c) => c.classArmId)]);
    if (!me && !manage) throw new ForbiddenException('Only staff with a staff record can write in the communication book');
    const user = me ? null : await this.prisma.root.user.findUnique({ where: { id: userId }, select: { firstName: true, lastName: true } });
    return { side: 'SCHOOL', userId, staffId: me?.id ?? null, name: fullName(me ?? user ?? { firstName: 'School', lastName: 'office' }), manage, arms, lead };
  }

  private async parent(): Promise<Extract<Who, { side: 'HOME' }>> {
    const ctx = currentContext();
    const userId = ctx.userId;
    if (!userId) throw new ForbiddenException('Sign in first');
    const links = await this.prisma.db.studentGuardian.findMany({
      where: { guardian: { userId }, student: { status: 'ACTIVE' } },
      select: { studentId: true, guardian: { select: { firstName: true, lastName: true, relationship: true } } },
    });
    const children = new Map(links.map((l) => [l.studentId, { guardianName: fullName(l.guardian), relationship: l.guardian.relationship }]));
    return { side: 'HOME', userId, children };
  }

  /** The student, if this member of staff may open their book. */
  private async staffStudent(who: Extract<Who, { side: 'SCHOOL' }>, studentId: string) {
    const s = await this.prisma.db.student.findFirst({
      where: { id: studentId, status: 'ACTIVE' },
      select: { id: true, firstName: true, lastName: true, classArmId: true, classArm: { select: { name: true, classLevel: { select: { name: true } } } } },
    });
    if (!s) throw new NotFoundException('Student not found');
    if (!who.manage && (!s.classArmId || !who.arms.has(s.classArmId))) throw new ForbiddenException('You can only open the communication books of classes you lead or teach');
    return s;
  }

  private async familyStudent(who: Extract<Who, { side: 'HOME' }>, studentId: string) {
    if (!who.children.has(studentId)) throw new ForbiddenException('You can only see your own children');
    const s = await this.prisma.db.student.findFirst({
      where: { id: studentId, status: 'ACTIVE' },
      select: { id: true, firstName: true, lastName: true, classArmId: true, classArm: { select: { name: true, classLevel: { select: { name: true } } } } },
    });
    if (!s) throw new NotFoundException('Student not found');
    return s;
  }

  /** "Class teacher", "Mathematics teacher" or the staff member's job title. */
  private async staffRole(who: Extract<Who, { side: 'SCHOOL' }>, classArmId: string | null): Promise<string | null> {
    if (classArmId && who.lead.has(classArmId)) return 'Class teacher';
    if (who.staffId && classArmId) {
      const subj = await this.prisma.db.classSubject.findFirst({ where: { classArmId, teacherId: who.staffId }, select: { subject: { select: { name: true } } } });
      if (subj) return `${subj.subject.name} teacher`;
    }
    if (who.staffId) {
      const s = await this.prisma.db.staff.findUnique({ where: { id: who.staffId }, select: { jobTitle: true } });
      if (s?.jobTitle) return s.jobTitle;
    }
    // No class or job title: the person's role at the school ("Principal").
    const m = await this.prisma.root.membership.findUnique({
      where: { tenantId_userId: { tenantId: currentTenantId(), userId: who.userId } },
      select: { roles: { select: { role: { select: { name: true, key: true } } } } },
    });
    const roles = (m?.roles ?? []).map((r) => r.role).filter((r) => r.key !== 'parent');
    return roles[0]?.name ?? null;
  }

  private row(e: CommBookEntry, viewerUserId: string, viewerSide: CommBookSide): CommBookEntryRow {
    const mine = e.authorUserId === viewerUserId && e.side === viewerSide;
    const fresh = Date.now() - e.createdAt.getTime() < COMM_BOOK_DELETE_HOURS * 3600_000;
    return {
      id: e.id,
      side: e.side as CommBookSide,
      authorName: e.authorName,
      authorRole: e.authorRole,
      body: e.body,
      createdAt: e.createdAt.toISOString(),
      classNote: !!e.batchId,
      seenAt: e.seenAt?.toISOString() ?? null,
      seenByName: e.seenByName,
      mine,
      canDelete: mine && !e.seenAt && fresh,
    };
  }

  private async page(studentId: string, before: string | undefined, viewerUserId: string, side: CommBookSide) {
    let cursorAt: Date | undefined;
    if (before) {
      const c = await this.prisma.db.commBookEntry.findFirst({ where: { id: before, studentId }, select: { createdAt: true } });
      cursorAt = c?.createdAt;
    }
    const rows = await this.prisma.db.commBookEntry.findMany({
      where: { studentId, ...(cursorAt ? { createdAt: { lt: cursorAt } } : {}) },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: COMM_BOOK_PAGE + 1,
    });
    return { entries: rows.slice(0, COMM_BOOK_PAGE).map((e) => this.row(e, viewerUserId, side)), hasMore: rows.length > COMM_BOOK_PAGE };
  }

  private studentOut(s: { id: string; firstName: string; lastName: string; classArm: { name: string; classLevel: { name: string } } | null }) {
    return { id: s.id, name: fullName(s), firstName: s.firstName, className: s.classArm ? armLabel(s.classArm) : null };
  }

  // ------------------------------------------------------------ staff

  async classes(): Promise<CommBookClass[]> {
    const who = await this.staff();
    const arms = await this.prisma.db.classArm.findMany({
      where: who.manage ? {} : { id: { in: [...who.arms] } },
      select: { id: true, name: true, classLevel: { select: { name: true, order: true } }, _count: { select: { students: { where: { status: 'ACTIVE' } } } } },
    });
    if (!arms.length) return [];
    const unread = await this.prisma.db.commBookEntry.findMany({
      where: { side: 'HOME', seenAt: null, student: { status: 'ACTIVE', classArmId: { in: arms.map((a) => a.id) } } },
      select: { student: { select: { classArmId: true } } },
    });
    const byArm = new Map<string, number>();
    for (const u of unread) if (u.student.classArmId) byArm.set(u.student.classArmId, (byArm.get(u.student.classArmId) ?? 0) + 1);
    return arms
      .map((a) => ({ classArmId: a.id, label: armLabel(a), lead: who.lead.has(a.id), students: a._count.students, unreadFromHome: byArm.get(a.id) ?? 0, sort: a.classLevel.order }))
      .sort((a, b) => Number(b.lead) - Number(a.lead) || Number(b.unreadFromHome > 0) - Number(a.unreadFromHome > 0) || a.sort - b.sort || a.label.localeCompare(b.label))
      .map(({ sort: _s, ...c }) => c);
  }

  async classView(classArmId: string): Promise<CommBookClassView> {
    const who = await this.staff();
    if (!who.manage && !who.arms.has(classArmId)) throw new ForbiddenException('You can only open the communication books of classes you lead or teach');
    const arm = await this.prisma.db.classArm.findUnique({ where: { id: classArmId }, select: { id: true, name: true, classLevel: { select: { name: true } } } });
    if (!arm) throw new NotFoundException('Class not found');
    const students = await this.prisma.db.student.findMany({
      where: { classArmId, status: 'ACTIVE' },
      select: { id: true, firstName: true, lastName: true, admissionNumber: true, guardians: { select: { guardian: { select: { userId: true } } } } },
      orderBy: [{ firstName: 'asc' }, { lastName: 'asc' }],
    });
    const ids = students.map((s) => s.id);
    const [last, unread, unsigned] = ids.length
      ? await Promise.all([
          this.prisma.db.commBookEntry.findMany({ where: { studentId: { in: ids } }, orderBy: { createdAt: 'desc' }, distinct: ['studentId'], select: { studentId: true, createdAt: true, side: true, body: true } }),
          this.prisma.db.commBookEntry.groupBy({ by: ['studentId'], where: { studentId: { in: ids }, side: 'HOME', seenAt: null }, _count: { _all: true } }),
          this.prisma.db.commBookEntry.groupBy({ by: ['studentId'], where: { studentId: { in: ids }, side: 'SCHOOL', seenAt: null }, _count: { _all: true } }),
        ])
      : [[], [], []];
    const lastBy = new Map(last.map((l) => [l.studentId, l]));
    const unreadBy = new Map(unread.map((u) => [u.studentId, u._count._all]));
    const unsignedBy = new Map(unsigned.map((u) => [u.studentId, u._count._all]));
    const rows: CommBookStudentRow[] = students.map((s) => {
      const l = lastBy.get(s.id);
      return {
        id: s.id,
        name: fullName(s),
        admissionNumber: s.admissionNumber,
        lastAt: l?.createdAt.toISOString() ?? null,
        lastSide: (l?.side as CommBookSide | undefined) ?? null,
        lastSnippet: l ? snippet(l.body) : null,
        unreadFromHome: unreadBy.get(s.id) ?? 0,
        unsigned: unsignedBy.get(s.id) ?? 0,
        parentAccounts: new Set(s.guardians.map((g) => g.guardian.userId).filter(Boolean)).size,
      };
    });
    return { classArmId: arm.id, label: armLabel(arm), students: rows };
  }

  async staffThread(studentId: string, before?: string): Promise<CommBookThread> {
    const who = await this.staff();
    const s = await this.staffStudent(who, studentId);
    return { student: this.studentOut(s), ...(await this.page(studentId, before, who.userId, 'SCHOOL')) };
  }

  /** The school has read the parents' notes in this book. */
  async staffRead(studentId: string): Promise<{ read: number }> {
    const who = await this.staff();
    await this.staffStudent(who, studentId);
    const r = await this.prisma.db.commBookEntry.updateMany({ where: { studentId, side: 'HOME', seenAt: null }, data: { seenAt: new Date(), seenByUserId: who.userId, seenByName: who.name } });
    return { read: r.count };
  }

  async staffWrite(studentId: string, body: string): Promise<CommBookPostResult> {
    const who = await this.staff();
    const s = await this.staffStudent(who, studentId);
    const role = await this.staffRole(who, s.classArmId);
    const e = await this.prisma.db.commBookEntry.create({
      data: { tenantId: currentTenantId(), studentId, side: 'SCHOOL', authorUserId: who.userId, authorName: who.name, authorRole: role, body },
    });
    const notified = await this.notifyFamilies([studentId], (first) => ({ title: `A note about ${first} from school`, body: `${who.name}${role ? ` (${role})` : ''}: ${snippet(body)}` }));
    return { entry: this.row(e, who.userId, 'SCHOOL'), notified };
  }

  /** The same note in the book of every active student in a class. */
  async classNote(classArmId: string, body: string): Promise<CommBookClassNoteResult> {
    const who = await this.staff();
    if (!who.manage && !who.arms.has(classArmId)) throw new ForbiddenException('You can only write to classes you lead or teach');
    const students = await this.prisma.db.student.findMany({ where: { classArmId, status: 'ACTIVE' }, select: { id: true } });
    if (!students.length) throw new BadRequestException('There are no students in this class yet');
    const role = await this.staffRole(who, classArmId);
    const batchId = randomUUID();
    const tenantId = currentTenantId();
    await this.prisma.db.commBookEntry.createMany({
      data: students.map((s) => ({ tenantId, studentId: s.id, side: 'SCHOOL', authorUserId: who.userId, authorName: who.name, authorRole: role, body, batchId })),
    });
    const parentsNotified = await this.notifyFamilies(
      students.map((s) => s.id),
      (first) => ({ title: `A class note from school`, body: `${who.name}${role ? ` (${role})` : ''}, for ${first}’s class: ${snippet(body)}` }),
      true,
    );
    return { students: students.length, parentsNotified };
  }

  // ------------------------------------------------------------ parents

  async familyThread(studentId: string, before?: string): Promise<CommBookThread> {
    const who = await this.parent();
    const s = await this.familyStudent(who, studentId);
    return { student: this.studentOut(s), ...(await this.page(studentId, before, who.userId, 'HOME')) };
  }

  async familyWrite(studentId: string, body: string): Promise<CommBookPostResult> {
    const who = await this.parent();
    const s = await this.familyStudent(who, studentId);
    const g = who.children.get(studentId)!;
    const e = await this.prisma.db.commBookEntry.create({
      data: { tenantId: currentTenantId(), studentId, side: 'HOME', authorUserId: who.userId, authorName: g.guardianName, authorRole: g.relationship || null, body },
    });
    const notified = await this.notifyStaff(s, g.guardianName, body);
    return { entry: this.row(e, who.userId, 'HOME'), notified };
  }

  /** A parent signs a school note: "I have read this". */
  async sign(entryId: string): Promise<CommBookEntryRow> {
    const who = await this.parent();
    const e = await this.prisma.db.commBookEntry.findUnique({ where: { id: entryId } });
    if (!e || !who.children.has(e.studentId)) throw new NotFoundException('Note not found');
    if (e.side !== 'SCHOOL') throw new BadRequestException('Only notes from school are signed');
    if (e.seenAt) return this.row(e, who.userId, 'HOME');
    const g = who.children.get(e.studentId)!;
    // Only the first signature counts; a second parent signing at the same moment changes nothing.
    await this.prisma.db.commBookEntry.updateMany({ where: { id: e.id, seenAt: null }, data: { seenAt: new Date(), seenByUserId: who.userId, seenByName: g.guardianName } });
    const after = await this.prisma.db.commBookEntry.findUniqueOrThrow({ where: { id: e.id } });
    return this.row(after, who.userId, 'HOME');
  }

  // ------------------------------------------------------------ either side

  /** The author deletes their own note while the other side has not read it (and within a day). */
  async remove(entryId: string): Promise<{ ok: true }> {
    const ctx = currentContext();
    const e = await this.prisma.db.commBookEntry.findUnique({ where: { id: entryId } });
    if (!e || !ctx.userId || e.authorUserId !== ctx.userId) throw new NotFoundException('Note not found');
    // Still allowed to reach this child's book (a parent unlinked or a teacher moved off the class can't).
    if (e.side === 'HOME') await this.familyStudent(await this.parent(), e.studentId);
    else await this.staffStudent(await this.staff(), e.studentId);
    if (e.seenAt) throw new BadRequestException('This note has been read, so it stays in the book');
    if (Date.now() - e.createdAt.getTime() > COMM_BOOK_DELETE_HOURS * 3600_000) throw new BadRequestException('Notes can only be deleted on the day they were written');
    const r = await this.prisma.db.commBookEntry.deleteMany({ where: { id: e.id, seenAt: null } });
    if (!r.count) throw new BadRequestException('This note has been read, so it stays in the book');
    return { ok: true };
  }

  // ------------------------------------------------------------ notifications

  private async consentRequired(tenantId: string): Promise<boolean> {
    const t = await this.prisma.root.tenant.findUnique({ where: { id: tenantId }, select: { portalSettings: true } });
    const flag = (t?.portalSettings as { dataProtection?: { consentRequired?: unknown } } | null)?.dataProtection?.consentRequired;
    return typeof flag === 'boolean' ? flag : DEFAULT_DATA_PROTECTION_SETTINGS.consentRequired;
  }

  /** In-app (and push) to each child's parents; one per parent for a class note. Parents held at the consent step get nothing. */
  private async notifyFamilies(studentIds: string[], text: (firstName: string) => { title: string; body: string }, onePerParent = false): Promise<number> {
    const tenantId = currentTenantId();
    const [links, consent] = await Promise.all([
      this.prisma.root.studentGuardian.findMany({
        where: { tenantId, studentId: { in: studentIds } },
        select: { studentId: true, student: { select: { firstName: true } }, guardian: { select: { userId: true, dataConsentVersion: true } } },
      }),
      this.consentRequired(tenantId),
    ]);
    const seen = new Set<string>();
    const rows: Prisma.NotificationCreateManyInput[] = [];
    for (const l of links) {
      const uid = l.guardian.userId;
      if (!uid) continue;
      if (consent && l.guardian.dataConsentVersion !== PRIVACY_NOTICE_VERSION) continue;
      const key = onePerParent ? uid : `${uid}:${l.studentId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const { title, body } = text(l.student.firstName);
      rows.push({ tenantId, userId: uid, title: title.slice(0, 160), body: body.slice(0, 500), link: `/school/book/${l.studentId}` });
    }
    await this.deliver(rows);
    return rows.length;
  }

  /** A parent wrote: tell the class teacher and whoever last wrote to this family from school. */
  private async notifyStaff(s: { id: string; firstName: string; classArmId: string | null }, parentName: string, body: string): Promise<number> {
    const tenantId = currentTenantId();
    const [arm, lastSchool] = await Promise.all([
      s.classArmId ? this.prisma.db.classArm.findUnique({ where: { id: s.classArmId }, select: { classTeacher: { select: { userId: true, exitedOn: true } } } }) : null,
      this.prisma.db.commBookEntry.findFirst({ where: { studentId: s.id, side: 'SCHOOL' }, orderBy: { createdAt: 'desc' }, select: { authorUserId: true } }),
    ]);
    const users = new Set<string>();
    if (arm?.classTeacher?.userId && !arm.classTeacher.exitedOn) users.add(arm.classTeacher.userId);
    if (lastSchool?.authorUserId) users.add(lastSchool.authorUserId);
    const rows = [...users].map((userId) => ({
      tenantId,
      userId,
      title: `${parentName} wrote in ${s.firstName}’s communication book`.slice(0, 160),
      body: snippet(body),
      link: `/communication-book?student=${s.id}`,
    }));
    await this.deliver(rows);
    return rows.length;
  }

  private async deliver(rows: Prisma.NotificationCreateManyInput[]) {
    if (!rows.length) return;
    await this.prisma.root.notification.createMany({ data: rows });
    if (this.channels.pushEnabled()) {
      // Best effort, off the request path.
      void Promise.allSettled(rows.map((r) => this.channels.sendPush(r.userId, { title: r.title, body: r.body ?? '', url: r.link ?? null }))).then((res) => {
        const failed = res.filter((x) => x.status === 'rejected').length;
        if (failed) this.logger.debug(`Communication book push: ${failed} of ${res.length} not delivered`);
      });
    }
  }
}
