import { Body, Controller, Delete, Get, HttpCode, Module, Param, Post, Query } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  commBookNoteSchema,
  commBookPageQuerySchema,
  type CommBookClass,
  type CommBookClassNoteResult,
  type CommBookClassView,
  type CommBookEntryRow,
  type CommBookNoteInput,
  type CommBookPostResult,
  type CommBookThread,
} from '@aischool/shared';
import type { z } from 'zod';
import { CommsModule } from '../comms/comms.module';
import { RequireFeature, RequirePermissions } from '../common/decorators';
import { ZodPipe } from '../common/zod.pipe';
import { CommBookService } from './comm-book.service';

type PageQuery = z.infer<typeof commBookPageQuerySchema>;

/**
 * The communication book (part of the messaging module). Staff routes need
 * commbook.write and reach only classes the person leads or teaches unless
 * they also hold commbook.manage; family routes are for parents and reach
 * only their own children.
 */
@Controller('comm-book')
@RequireFeature('messaging')
export class CommBookController {
  constructor(private readonly book: CommBookService) {}

  // ---------------------------------------------------------------- staff

  @Get('classes')
  @RequirePermissions('commbook.write')
  classes(): Promise<CommBookClass[]> {
    return this.book.classes();
  }

  @Get('classes/:id')
  @RequirePermissions('commbook.write')
  classView(@Param('id') id: string): Promise<CommBookClassView> {
    return this.book.classView(id);
  }

  @Post('classes/:id/notes')
  @HttpCode(200)
  @RequirePermissions('commbook.write')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  classNote(@Param('id') id: string, @Body(new ZodPipe(commBookNoteSchema)) body: CommBookNoteInput): Promise<CommBookClassNoteResult> {
    return this.book.classNote(id, body.body);
  }

  @Get('students/:id')
  @RequirePermissions('commbook.write')
  staffThread(@Param('id') id: string, @Query(new ZodPipe(commBookPageQuerySchema)) q: PageQuery): Promise<CommBookThread> {
    return this.book.staffThread(id, q.before);
  }

  @Post('students/:id/read')
  @HttpCode(200)
  @RequirePermissions('commbook.write')
  staffRead(@Param('id') id: string): Promise<{ read: number }> {
    return this.book.staffRead(id);
  }

  @Post('students/:id/notes')
  @HttpCode(200)
  @RequirePermissions('commbook.write')
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  staffWrite(@Param('id') id: string, @Body(new ZodPipe(commBookNoteSchema)) body: CommBookNoteInput): Promise<CommBookPostResult> {
    return this.book.staffWrite(id, body.body);
  }

  // ---------------------------------------------------------------- parents

  @Get('family/:studentId')
  @RequirePermissions('family.manage')
  familyThread(@Param('studentId') id: string, @Query(new ZodPipe(commBookPageQuerySchema)) q: PageQuery): Promise<CommBookThread> {
    return this.book.familyThread(id, q.before);
  }

  @Post('family/:studentId/notes')
  @HttpCode(200)
  @RequirePermissions('family.manage')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  familyWrite(@Param('studentId') id: string, @Body(new ZodPipe(commBookNoteSchema)) body: CommBookNoteInput): Promise<CommBookPostResult> {
    return this.book.familyWrite(id, body.body);
  }

  @Post('entries/:id/sign')
  @HttpCode(200)
  @RequirePermissions('family.manage')
  sign(@Param('id') id: string): Promise<CommBookEntryRow> {
    return this.book.sign(id);
  }

  // ---------------------------------------------------------------- either side (the service checks it is the author)

  @Delete('entries/:id')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  remove(@Param('id') id: string): Promise<{ ok: true }> {
    return this.book.remove(id);
  }
}

@Module({
  imports: [CommsModule],
  controllers: [CommBookController],
  providers: [CommBookService],
})
export class CommBookModule {}
