import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import { withRouteErrors } from './route-error';
import { AppShell } from '@/components/layout/app-shell';
import { TwoFactorGate } from '@/features/auth/two-factor-gate';
import { ConsentGate } from '@/features/data-protection/consent-gate';
import { BootLoader } from '@/components/layout/boot-loader';
import { AmbassadorRedirect, RedirectIfAuthed, RequireAuth, RequireFeature, RequirePermission, RequirePlatform } from './guards';
import { RequireAuthOrLanding } from '@/features/landing/landing-gate';
import { UPCOMING_MODULES } from './modules';

const LoginPage = lazy(() => import('@/features/auth/login-page'));
const OverviewPage = lazy(() => import('@/features/overview/overview-page'));
const AiPage = lazy(() => import('@/features/ai/ai-page'));
const InsightsPage = lazy(() => import('@/features/ai/insights-page'));
const UsagePage = lazy(() => import('@/features/ai/usage-page'));
const StudentsPage = lazy(() => import('@/features/students/students-page'));
const ParentsPage = lazy(() => import('@/features/guardians/parents-page'));
const StaffPage = lazy(() => import('@/features/staff/staff-page'));
const SetupPage = lazy(() => import('@/features/onboarding/setup-page'));
const ImportPage = lazy(() => import('@/features/onboarding/import-page'));
const AcademicsPage = lazy(() => import('@/features/academics/academics-page'));
const PromotionPage = lazy(() => import('@/features/academics/promotion-page'));
const CurriculumPage = lazy(() => import('@/features/curriculum/curriculum-page'));
const CurriculumDetailPage = lazy(() => import('@/features/curriculum/curriculum-detail-page'));
const SchemesPage = lazy(() => import('@/features/schemes/schemes-page'));
const SchemeDetailPage = lazy(() => import('@/features/schemes/scheme-detail-page'));
const LessonsPage = lazy(() => import('@/features/lessons/lessons-page'));
const LessonDetailPage = lazy(() => import('@/features/lessons/lesson-detail-page'));
const LessonVettingPage = lazy(() => import('@/features/lessons/vetting-page'));
const QuestionsPage = lazy(() => import('@/features/questions/questions-page'));
const ExamsPage = lazy(() => import('@/features/exams/exams-page'));
const PaperDetailPage = lazy(() => import('@/features/exams/paper-detail-page'));
const ResultsPage = lazy(() => import('@/features/results/results-page'));
const ReportCardsPage = lazy(() => import('@/features/report-cards/report-cards-page'));
const ReportCardPage = lazy(() => import('@/features/report-cards/report-card-page'));
const ReportLayoutsPage = lazy(() => import('@/features/report-cards/layouts-page'));
const ReportLayoutEditorPage = lazy(() => import('@/features/report-cards/layout-editor-page'));
const TraitRatingsPage = lazy(() => import('@/features/report-cards/trait-ratings-page'));
const TimetablePage = lazy(() => import('@/features/timetable/timetable-page'));
const TimetableSetupPage = lazy(() => import('@/features/timetable/setup/setup-page'));
const AttendancePage = lazy(() => import('@/features/attendance/attendance-page'));
const StudentAttendancePage = lazy(() => import('@/features/attendance/student-attendance-page'));
const KioskPage = lazy(() => import('@/features/attendance/kiosk-page'));
const CheckInPage = lazy(() => import('@/features/attendance/check-in-page'));
const GatePage = lazy(() => import('@/features/gate/gate-page'));
const GatePassesPage = lazy(() => import('@/features/gate/passes-page'));
const FeesPage = lazy(() => import('@/features/finance/fees-page'));
const InvoicePage = lazy(() => import('@/features/finance/invoice-page'));
const ReceiptPage = lazy(() => import('@/features/finance/receipt-page'));
const PaymentsPage = lazy(() => import('@/features/finance/payments-page'));
const ExpensesPage = lazy(() => import('@/features/finance/expenses-page'));
const AccountingPage = lazy(() => import('@/features/finance/accounting-page'));
const PayPage = lazy(() => import('@/features/finance/pay-page'));
const PayDonePage = lazy(() => import('@/features/finance/pay-done-page'));
const ResultPinsPage = lazy(() => import('@/features/result-pins/result-pins-page'));
const CheckResultPage = lazy(() => import('@/features/result-pins/public-checker').then((m) => ({ default: m.PlatformCheckResultPage })));
const PinBoughtPage = lazy(() => import('@/features/result-pins/public-checker').then((m) => ({ default: m.PlatformPinBoughtPage })));
const HrOverviewPage = lazy(() => import('@/features/hr/hr-overview-page'));
const EmployeesPage = lazy(() => import('@/features/hr/employees-page'));
const EmployeePage = lazy(() => import('@/features/hr/employee-page'));
const LeavePage = lazy(() => import('@/features/hr/leave-page'));
const AwardsPage = lazy(() => import('@/features/hr/awards-page'));
const PayrollPage = lazy(() => import('@/features/hr/payroll-page'));
const PayrollRunPage = lazy(() => import('@/features/hr/payroll-run-page'));
const PayslipPage = lazy(() => import('@/features/hr/payslip-page'));
const MyHrPage = lazy(() => import('@/features/hr/my-hr-page'));
const LibraryPage = lazy(() => import('@/features/operations/library-page'));
const InventoryPage = lazy(() => import('@/features/operations/inventory-page'));
const TransportPage = lazy(() => import('@/features/operations/transport-page'));
const DriverPage = lazy(() => import('@/features/bus/driver-page'));
const RoutePage = lazy(() => import('@/features/operations/route-page'));
const HostelPage = lazy(() => import('@/features/operations/hostel-page'));
const ReceptionPage = lazy(() => import('@/features/operations/reception-page'));
const AdmissionsPage = lazy(() => import('@/features/admissions/admissions-page'));
const ApplicationPage = lazy(() => import('@/features/admissions/application-page'));
const ApplicationFormPage = lazy(() => import('@/features/admissions/application-form-page'));
const OfferLetterPage = lazy(() => import('@/features/admissions/offer-letter-page'));
const CertificatesPage = lazy(() => import('@/features/operations/certificates-page'));
const CertificatePage = lazy(() => import('@/features/operations/certificate-page'));
const IdCardsPage = lazy(() => import('@/features/operations/id-cards-page'));
const VerifyPage = lazy(() => import('@/features/operations/verify-page'));
const LivePage = lazy(() => import('@/features/live/live-page'));
const LiveClassPage = lazy(() => import('@/features/live/class-page'));
const LiveSettingsPage = lazy(() => import('@/features/live/settings-page'));
const HomeworkPage = lazy(() => import('@/features/live/homework-page'));
const LearningPage = lazy(() => import('@/features/live/learning-page'));
const SubmissionsPage = lazy(() => import('@/features/live/submissions-page'));
const AssignmentPage = lazy(() => import('@/features/live/assignment-page'));
const MessagesPage = lazy(() => import('@/features/comms/messages-page'));
const ComposePage = lazy(() => import('@/features/comms/compose-page'));
const BroadcastPage = lazy(() => import('@/features/comms/broadcast-page'));
const CommsSettingsPage = lazy(() => import('@/features/comms/settings-page'));
const WhatsappAssistantPage = lazy(() => import('@/features/comms/whatsapp-assistant-page'));
const ParentLinesPage = lazy(() => import('@/features/comms/parent-lines-page'));
const NoticeboardPage = lazy(() => import('@/features/comms/noticeboard-page'));
const CalendarPage = lazy(() => import('@/features/comms/calendar-page'));
const BirthdaysPage = lazy(() => import('@/features/birthdays/birthdays-page'));
const SettingsLayout = lazy(() => import('@/features/settings/settings-layout'));
const SchoolProfilePage = lazy(() => import('@/features/settings/school-profile-page'));
const UsersPage = lazy(() => import('@/features/settings/users-page'));
const RolesPage = lazy(() => import('@/features/settings/roles-page'));
const AuditPage = lazy(() => import('@/features/settings/audit-page'));
const SchoolBillingPage = lazy(() => import('@/features/billing/school-billing-page'));
const SupportPage = lazy(() => import('@/features/support/support-page'));
const SchoolTicketPage = lazy(() => import('@/features/support/ticket-page'));
const ConsoleOverviewPage = lazy(() => import('@/features/platform/overview-page'));
const ConsoleSchoolsPage = lazy(() => import('@/features/platform/schools-page'));
const ConsoleSchoolPage = lazy(() => import('@/features/platform/school-detail-page'));
const ConsoleBranchesPage = lazy(() => import('@/features/platform/branches-page'));
const ConsoleBillingPage = lazy(() => import('@/features/platform/billing-page'));
const ConsolePlansPage = lazy(() => import('@/features/platform/plans-page'));
const ConsoleUsagePage = lazy(() => import('@/features/platform/usage-page'));
const ConsoleDomainsPage = lazy(() => import('@/features/platform/domains-page'));
const ConsoleSupportPage = lazy(() => import('@/features/platform/support-page'));
const ConsoleTicketPage = lazy(() => import('@/features/platform/ticket-page'));
const ConsoleHealthPage = lazy(() => import('@/features/platform/health-page'));
const ConsoleFlagsPage = lazy(() => import('@/features/platform/flags-page'));
const ConsoleAuditPage = lazy(() => import('@/features/platform/audit-page'));
const ConsoleTeamPage = lazy(() => import('@/features/platform/team-page'));
const ConsoleRevenuePage = lazy(() => import('@/features/platform/revenue-page'));
const ConsoleUnitEconomicsPage = lazy(() => import('@/features/platform/unit-economics-page'));
const ConsoleProductsPage = lazy(() => import('@/features/platform/products-page'));
const ConsoleFamilyPage = lazy(() => import('@/features/platform/family-page'));
const ConsoleContentPage = lazy(() => import('@/features/platform/content-page'));
const ConsoleAiModelsPage = lazy(() => import('@/features/platform/ai-models-page'));
const ConsoleParentLinesPage = lazy(() => import('@/features/platform/parent-lines-page'));
const SponsorshipsPage = lazy(() => import('@/features/sponsorships/sponsorships-page'));
const KnowledgePage = lazy(() => import('@/features/knowledge/knowledge-page'));
const WebsiteLayout = lazy(() => import('@/features/website/website-layout'));
const WebsiteOverviewTab = lazy(() => import('@/features/website/overview-tab'));
const WebsitePagesTab = lazy(() => import('@/features/website/pages-tab'));
const WebsiteNewsTab = lazy(() => import('@/features/website/news-tab'));
const WebsiteGalleryTab = lazy(() => import('@/features/website/content-tabs').then((m) => ({ default: m.WebsiteGalleryTab })));
const WebsiteDownloadsTab = lazy(() => import('@/features/website/content-tabs').then((m) => ({ default: m.WebsiteDownloadsTab })));
const WebsiteTeachersTab = lazy(() => import('@/features/website/people-tabs').then((m) => ({ default: m.WebsiteTeachersTab })));
const WebsiteEventsTab = lazy(() => import('@/features/website/people-tabs').then((m) => ({ default: m.WebsiteEventsTab })));
const WebsiteInboxTab = lazy(() => import('@/features/website/inbox-tab'));
const WebsiteCodesTab = lazy(() => import('@/features/website/codes-tab'));
const PublicSiteRoute = lazy(() => import('@/features/website/public/site-app').then((m) => ({ default: m.PublicSiteRoute })));
const ComingSoonPage = lazy(() => import('@/features/coming-soon/coming-soon-page'));
const NotFoundPage = lazy(() => import('@/features/not-found/not-found-page'));
const LearnHomePage = lazy(() => import('@/features/learning/learn-home-page'));
const TutorPage = lazy(() => import('@/features/learning/tutor-page'));
const LearnProgressPage = lazy(() => import('@/features/learning/progress-page'));
const StudyPlansPage = lazy(() => import('@/features/learning/plans-page'));
const FlashcardsPage = lazy(() => import('@/features/learning/flashcards-page'));
const AttemptPage = lazy(() => import('@/features/learning/attempt-page'));
const ExamAcademyPage = lazy(() => import('@/features/learning/exams-page'));
const SittingPage = lazy(() => import('@/features/learning/sitting-page'));
const PracticalHubPage = lazy(() => import('@/features/practicals/hub-page'));
const PracticalSubjectPage = lazy(() => import('@/features/practicals/hub-page').then((m) => ({ default: m.PracticalSubjectPage })));
const PracticalCategoryPage = lazy(() => import('@/features/practicals/hub-page').then((m) => ({ default: m.PracticalCategoryPage })));
const PracticalLessonPage = lazy(() => import('@/features/practicals/lesson-page'));
const PracticalLabPage = lazy(() => import('@/features/practicals/lab-page'));
const PracticalTeachingPage = lazy(() => import('@/features/practicals/teaching-page'));
const PracticalReviewPage = lazy(() => import('@/features/practicals/teaching-page').then((m) => ({ default: m.PracticalReviewPage })));
const OnlineExamsPage = lazy(() => import('@/features/cbt/online-exams-page'));
const PracticalTestsPage = lazy(() => import('@/features/practical-tests/list-page'));
const PracticalTestPage = lazy(() => import('@/features/practical-tests/results-page'));
const OnlineExamPage = lazy(() => import('@/features/cbt/exam-page'));
const MyExamsPage = lazy(() => import('@/features/cbt/my-exams-page'));
const ExamRoomPage = lazy(() => import('@/features/cbt/exam-room-page'));
const UtmeRoomPage = lazy(() => import('@/features/learning/utme-room-page'));
const OfflineExamsPage = lazy(() => import('@/features/cbt/offline/offline-exams-page'));
const OfflineRoomPage = lazy(() => import('@/features/cbt/offline/offline-room-page'));
const InvigilatorSheetPage = lazy(() => import('@/features/cbt/offline/invigilator-sheet-page'));
const FamilyPage = lazy(() => import('@/features/family/family-page'));
const ChildProgressPage = lazy(() => import('@/features/family/child-page'));
const AskSchoolPage = lazy(() => import('@/features/family/ask-page'));
const PortalRedirect = lazy(() => import('@/features/portal/ui').then((m) => ({ default: m.PortalRedirect })));
const PortalOverviewPage = lazy(() => import('@/features/portal/overview-page'));
const PortalAttendancePage = lazy(() => import('@/features/portal/attendance-page'));
const PortalResultsPage = lazy(() => import('@/features/portal/results-page'));
const PortalReportCardPage = lazy(() => import('@/features/portal/results-page').then((m) => ({ default: m.PortalReportCardPage })));
const PortalCalendarPage = lazy(() => import('@/features/portal/calendar-page'));
const PortalDownloadsPage = lazy(() => import('@/features/portal/downloads-page'));
const PortalWelfarePage = lazy(() => import('@/features/portal/welfare-page'));
const PortalBookPage = lazy(() => import('@/features/portal/book-page'));
const CommBookStaffPage = lazy(() => import('@/features/comm-book/staff-page'));
const PortalLearningUpdatesPage = lazy(() => import('@/features/portal/learning-updates'));
const PortalLearningUpdatePage = lazy(() => import('@/features/portal/learning-updates').then((m) => ({ default: m.PortalLearningUpdatePage })));
const BehaviourPage = lazy(() => import('@/features/welfare/behaviour-page'));
const SickBayPage = lazy(() => import('@/features/welfare/sick-bay-page'));
const HousesPage = lazy(() => import('@/features/houses/houses-page'));
const AlumniPage = lazy(() => import('@/features/alumni/alumni-page'));
const PortalFeesPage = lazy(() => import('@/features/portal/fees-page'));
const PortalCareersPage = lazy(() => import('@/features/portal/careers-page'));
const PortalTimetablePage = lazy(() => import('@/features/portal/timetable-page'));
const CareersHomePage = lazy(() => import('@/features/careers/home-page'));
const CareerLibraryPage = lazy(() => import('@/features/careers/library-page'));
const CareerPage = lazy(() => import('@/features/careers/career-page'));
const CareerQuizPage = lazy(() => import('@/features/careers/quiz-page'));
const CareerResultsPage = lazy(() => import('@/features/careers/quiz-page').then((m) => ({ default: m.CareerResultsPage })));
const TrackAdvisorPage = lazy(() => import('@/features/careers/advisor-page'));
const CounsellorPage = lazy(() => import('@/features/careers/counsellor-page'));
const CareerPlanPage = lazy(() => import('@/features/careers/plan-page'));
const CareersGuidancePage = lazy(() => import('@/features/careers/staff-page'));
const ClassInsightsPage = lazy(() => import('@/features/class-insights/class-insights-page'));
const ConsoleCareersPage = lazy(() => import('@/features/platform/careers-content-page'));
const SuccessPage = lazy(() => import('@/features/success/success-page'));
const SuccessReportPage = lazy(() => import('@/features/success/report-page'));
const PilotSchoolsPage = lazy(() => import('@/features/success/pilot-schools-page'));
const ReturnsPage = lazy(() => import('@/features/census/returns-page'));
const CensusProfilePage = lazy(() => import('@/features/census/profile-page'));
const CensusAggregatePage = lazy(() => import('@/features/census/aggregate-page'));
const JambOverviewPage = lazy(() => import('@/features/careers/jamb-pages'));
const JambSyllabusPage = lazy(() => import('@/features/careers/jamb-pages').then((m) => ({ default: m.JambSyllabusPage })));
const JambSubjectPage = lazy(() => import('@/features/careers/jamb-pages').then((m) => ({ default: m.JambSubjectPage })));
const JambFaqPage = lazy(() => import('@/features/careers/jamb-pages').then((m) => ({ default: m.JambFaqPage })));
const JambInstitutionsPage = lazy(() => import('@/features/careers/jamb-browse').then((m) => ({ default: m.JambInstitutionsPage })));
const JambInstitutionPage = lazy(() => import('@/features/careers/jamb-browse').then((m) => ({ default: m.JambInstitutionPage })));
const JambProgrammesPage = lazy(() => import('@/features/careers/jamb-browse').then((m) => ({ default: m.JambProgrammesPage })));
const JambCoursePage = lazy(() => import('@/features/careers/jamb-browse').then((m) => ({ default: m.JambCoursePage })));
const JambCheckPage = lazy(() => import('@/features/careers/jamb-check'));
const PortalReceiptPage = lazy(() => import('@/features/portal/receipt-page'));
const PortalSettingsPage = lazy(() => import('@/features/settings/portal-settings-page'));
const SecurityPage = lazy(() => import('@/features/settings/security-page'));
const BackupPage = lazy(() => import('@/features/settings/backup-page'));
const LegalPage = lazy(() => import('@/features/legal/legal-page'));
const SignupPage = lazy(() => import('@/features/signup/signup-pages'));
const SignupVerifyPage = lazy(() => import('@/features/signup/signup-pages').then((m) => ({ default: m.SignupVerifyPage })));
const PricingPage = lazy(() => import('@/features/signup/signup-pages').then((m) => ({ default: m.PricingPage })));
const PilotSignupPage = lazy(() => import('@/features/signup/signup-pages').then((m) => ({ default: m.PilotPage })));
const InvoiceDocumentPage = lazy(() => import('@/features/billing/invoice-document-page'));
const ConsoleSubscriptionsPage = lazy(() => import('@/features/platform/subscriptions-page'));
const ForSchoolsPage = lazy(() => import('@/features/sales/for-schools-page'));
const SalesDeckPage = lazy(() => import('@/features/sales/deck-page'));
const SalesCalculatorPage = lazy(() => import('@/features/sales/calculator-page'));
const ForBoardsPage = lazy(() => import('@/features/sales/for-boards-page'));
const DataProtectionPage = lazy(() => import('@/features/data-protection/admin-page'));
const MyPrivacyPage = lazy(() => import('@/features/data-protection/my-privacy-page'));
const MaterialsPage = lazy(() => import('@/features/materials/materials-page'));
const MaterialsLibraryPage = lazy(() => import('@/features/materials/library-page'));
const ModulesPage = lazy(() => import('@/features/lesson-modules/modules-page'));
const ModulePage = lazy(() => import('@/features/lesson-modules/module-page'));
const WorkbookPage = lazy(() => import('@/features/lesson-modules/workbook-page'));
const PresentPage = lazy(() => import('@/features/lesson-modules/present-page'));
const MyLessonsPage = lazy(() => import('@/features/lesson-modules/my-lessons-page'));
const MyLessonPage = lazy(() => import('@/features/lesson-modules/my-lesson-page'));
const LiveCheckInPage = lazy(() => import('@/features/lesson-modules/live-checkin-page'));
const GamesPage = lazy(() => import('@/features/games/games-page'));
const GamesPlayPage = lazy(() => import('@/features/games/play-page'));
const GamesLeaderboardPage = lazy(() => import('@/features/games/leaderboard-page'));
const AmbassadorsLandingPage = lazy(() => import('@/features/ambassadors/public-pages'));
const AmbassadorApplyPage = lazy(() => import('@/features/ambassadors/public-pages').then((m) => ({ default: m.AmbassadorApplyPage })));
const AmbassadorVerifyPage = lazy(() => import('@/features/ambassadors/public-pages').then((m) => ({ default: m.AmbassadorVerifyPage })));
const AmbassadorDashboardPage = lazy(() => import('@/features/ambassadors/dashboard-page'));
const ConsoleAmbassadorsPage = lazy(() => import('@/features/platform/ambassadors-page'));

const withSuspense = (node: ReactNode) => <Suspense fallback={<BootLoader label="Loading…" />}>{node}</Suspense>;

export const router = createBrowserRouter(withRouteErrors([
  {
    path: '/login',
    element: withSuspense(
      <RedirectIfAuthed>
        <LoginPage />
      </RedirectIfAuthed>,
    ),
  },
  // Full-screen pages without the app chrome (reception display, phone check-in).
  {
    path: '/attendance/kiosk',
    element: (
      <RequireAuth>
        {withSuspense(
          <RequirePermission permission="attendance.manage">
            <KioskPage />
          </RequirePermission>,
        )}
      </RequireAuth>
    ),
  },
  // Public parent payment pages: no sign-in, no app chrome.
  // Privacy notice, terms, DPA and the other legal pages: public, no app chrome.
  { path: '/legal/:doc?', element: withSuspense(<LegalPage />) },
  // Self-serve sign-up and the public plans: no sign-in, no app chrome.
  { path: '/pricing', element: withSuspense(<PricingPage />) },
  { path: '/signup', element: withSuspense(<SignupPage />) },
  { path: '/pilot', element: withSuspense(<PilotSignupPage />) },
  { path: '/signup/verify', element: withSuspense(<SignupVerifyPage />) },
  // Ambassador referral programme: public landing, application and email check; the signed-in ambassador's own page.
  { path: '/ambassadors', element: withSuspense(<AmbassadorsLandingPage />) },
  { path: '/ambassadors/apply', element: withSuspense(<AmbassadorApplyPage />) },
  { path: '/ambassadors/verify', element: withSuspense(<AmbassadorVerifyPage />) },
  { path: '/ambassador', element: <RequireAuth>{withSuspense(<AmbassadorDashboardPage />)}</RequireAuth> },
  // A printable AI School OS invoice or receipt (the school's own, or any from the console with ?from=console).
  { path: '/billing/invoices/:id', element: <RequireAuth>{withSuspense(<InvoiceDocumentPage />)}</RequireAuth> },
  // Sales kit: brochure, deck, savings calculator and the state boards page. Public, no app chrome.
  { path: '/for-schools', element: withSuspense(<ForSchoolsPage />) },
  { path: '/for-schools/deck', element: withSuspense(<SalesDeckPage />) },
  { path: '/for-schools/calculator', element: withSuspense(<SalesCalculatorPage />) },
  { path: '/for-boards', element: withSuspense(<ForBoardsPage />) },
  { path: '/pay/:token', element: withSuspense(<PayPage />) },
  { path: '/pay/:token/done', element: withSuspense(<PayDonePage />) },
  { path: '/check-result/:slug', element: withSuspense(<CheckResultPage />) },
  { path: '/check-result/:slug/bought', element: withSuspense(<PinBoughtPage />) },
  // Public QR verification for certificates and ID cards: no sign-in, no app chrome.
  { path: '/verify/certificate/:code', element: withSuspense(<VerifyPage kind="certificate" />) },
  { path: '/verify/id/:code', element: withSuspense(<VerifyPage kind="id" />) },
  // The public school website: no sign-in, no app chrome. On a school's own domain it renders at the root instead (see main.tsx).
  { path: '/s/:slug/*', element: <Suspense fallback={<div className="min-h-dvh bg-white" />}><PublicSiteRoute /></Suspense> },
  {
    path: '/check-in',
    element: <RequireAuth>{withSuspense(<CheckInPage />)}</RequireAuth>,
  },
  // The gate: scan students in and out, parents' pick-up notices, releasing children (reception or attendance managers).
  {
    path: '/gate',
    element: (
      <RequireAuth>
        {withSuspense(
          <RequirePermission permission={['reception.manage', 'attendance.manage']}>
            <GatePage />
          </RequirePermission>,
        )}
      </RequireAuth>
    ),
  },
  // The online exam room: full screen, no app chrome, so students stay focused on the paper.
  // Classroom mode: the teacher presents a lesson module full screen (projector, TV or laptop).
  {
    path: '/present/:sessionId',
    element: (
      <RequireAuth>
        {withSuspense(
          <RequirePermission permission={['lessons.manage', 'homework.manage', 'academics.manage', 'curriculum.manage']}>
            <PresentPage />
          </RequirePermission>,
        )}
      </RequireAuth>
    ),
  },
  {
    path: '/exam-room/:id',
    element: (
      <RequireAuth>
        {withSuspense(
          <RequirePermission permission="learning.use">
            <ExamRoomPage />
          </RequirePermission>,
        )}
      </RequireAuth>
    ),
  },
  // Exam Academy's JAMB UTME CBT mock: full screen like the real CBT software.
  {
    path: '/utme/:id',
    element: (
      <RequireAuth>
        {withSuspense(
          <RequirePermission permission="learning.use">
            <UtmeRoomPage />
          </RequirePermission>,
        )}
      </RequireAuth>
    ),
  },
  // Offline exams: full screen and no sign-in needed (an exam device may have no one signed in); the
  // pages only read this device's encrypted downloads, and syncing asks for a sign-in.
  { path: '/offline-exams', element: withSuspense(<OfflineExamsPage />) },
  { path: '/offline-exams/:key', element: withSuspense(<OfflineRoomPage />) },
  {
    path: '/',
    // Signed out on `/` itself: the public product landing page; otherwise exactly RequireAuth (see landing-gate.tsx).
    element: (
      <RequireAuthOrLanding>
        <AmbassadorRedirect>
          <TwoFactorGate>
            <ConsentGate>
              <AppShell />
            </ConsentGate>
          </TwoFactorGate>
        </AmbassadorRedirect>
      </RequireAuthOrLanding>
    ),
    children: [
      { index: true, element: <OverviewPage /> },
      {
        path: 'ai',
        element: (
          <RequirePermission permission="ai.use">
            <RequireFeature feature="ai">
              <AiPage />
            </RequireFeature>
          </RequirePermission>
        ),
      },
      {
        path: 'ai/insights',
        element: (
          <RequirePermission permission="students.read">
            <RequirePermission permission="attendance.read">
              <RequireFeature feature="ai">
                <InsightsPage />
              </RequireFeature>
            </RequirePermission>
          </RequirePermission>
        ),
      },
      {
        path: 'ai/usage',
        element: (
          <RequirePermission permission="ai.admin">
            <RequireFeature feature="ai">
              <UsagePage />
            </RequireFeature>
          </RequirePermission>
        ),
      },
      {
        path: 'students',
        element: (
          <RequirePermission permission="students.read">
            <StudentsPage />
          </RequirePermission>
        ),
      },
      {
        path: 'parents',
        element: (
          <RequirePermission permission="guardians.read">
            <ParentsPage />
          </RequirePermission>
        ),
      },
      {
        path: 'staff',
        element: (
          <RequirePermission permission="staff.read">
            <StaffPage />
          </RequirePermission>
        ),
      },
      {
        path: 'setup',
        element: (
          <RequirePermission permission="academics.manage">
            <SetupPage />
          </RequirePermission>
        ),
      },
      {
        // Each tab checks its own permissions; the page explains when none apply.
        path: 'import',
        element: <ImportPage />,
      },
      {
        path: 'academics',
        element: (
          <RequirePermission permission="academics.read">
            <AcademicsPage />
          </RequirePermission>
        ),
      },
      {
        path: 'academics/promotion',
        element: (
          <RequirePermission permission="academics.manage">
            <PromotionPage />
          </RequirePermission>
        ),
      },
      {
        path: 'curriculum',
        element: (
          <RequirePermission permission="curriculum.read">
            <CurriculumPage />
          </RequirePermission>
        ),
      },
      {
        path: 'curriculum/:id',
        element: (
          <RequirePermission permission="curriculum.read">
            <CurriculumDetailPage />
          </RequirePermission>
        ),
      },
      {
        path: 'schemes',
        element: (
          <RequirePermission permission="curriculum.read">
            <SchemesPage />
          </RequirePermission>
        ),
      },
      {
        path: 'schemes/:id',
        element: (
          <RequirePermission permission="curriculum.read">
            <SchemeDetailPage />
          </RequirePermission>
        ),
      },
      {
        path: 'lessons',
        element: (
          <RequirePermission permission="lessons.read">
            <LessonsPage />
          </RequirePermission>
        ),
      },
      {
        path: 'lessons/vetting',
        element: (
          <RequirePermission permission="lessons.approve">
            <LessonVettingPage />
          </RequirePermission>
        ),
      },
      {
        path: 'lessons/:id',
        element: (
          <RequirePermission permission="lessons.read">
            <LessonDetailPage />
          </RequirePermission>
        ),
      },
      {
        path: 'questions',
        element: (
          <RequirePermission permission="assessment.read">
            <QuestionsPage />
          </RequirePermission>
        ),
      },
      {
        path: 'exams',
        element: (
          <RequirePermission permission="assessment.read">
            <ExamsPage />
          </RequirePermission>
        ),
      },
      {
        path: 'exams/:id',
        element: (
          <RequirePermission permission="assessment.read">
            <PaperDetailPage />
          </RequirePermission>
        ),
      },
      {
        path: 'online-exams',
        element: (
          <RequirePermission permission="assessment.read">
            <OnlineExamsPage />
          </RequirePermission>
        ),
      },
      {
        path: 'online-exams/:id',
        element: (
          <RequirePermission permission="assessment.read">
            <OnlineExamPage />
          </RequirePermission>
        ),
      },
      {
        path: 'online-exams/:id/offline-sheet',
        element: (
          <RequirePermission permission="assessment.manage">
            <InvigilatorSheetPage />
          </RequirePermission>
        ),
      },
      // Practical tests: a virtual lab set as a timed class test or exam.
      { path: 'practical-tests', element: <RequirePermission permission="assessment.read"><PracticalTestsPage /></RequirePermission> },
      { path: 'practical-tests/:id', element: <RequirePermission permission="assessment.read"><PracticalTestPage /></RequirePermission> },
      { path: 'my-exams', element: <RequirePermission permission="learning.use"><MyExamsPage /></RequirePermission> },
      {
        path: 'results',
        element: (
          <RequirePermission permission="results.read">
            <ResultsPage />
          </RequirePermission>
        ),
      },
      {
        path: 'report-cards',
        element: (
          <RequirePermission permission="results.read">
            <ReportCardsPage />
          </RequirePermission>
        ),
      },
      {
        path: 'report-cards/layout',
        element: (
          <RequirePermission permission="results.read">
            <ReportLayoutsPage />
          </RequirePermission>
        ),
      },
      {
        path: 'report-cards/layout/:templateId',
        element: (
          <RequirePermission permission="results.read">
            <ReportLayoutEditorPage />
          </RequirePermission>
        ),
      },
      {
        path: 'report-cards/ratings',
        element: (
          <RequirePermission permission="results.read">
            <TraitRatingsPage />
          </RequirePermission>
        ),
      },
      {
        path: 'report-cards/:studentId',
        element: (
          <RequirePermission permission="results.read">
            <ReportCardPage />
          </RequirePermission>
        ),
      },
      {
        path: 'timetable',
        element: (
          <RequirePermission permission="timetable.read">
            <RequireFeature feature="timetable">
              <TimetablePage />
            </RequireFeature>
          </RequirePermission>
        ),
      },
      {
        path: 'timetable/setup',
        element: (
          <RequirePermission permission="timetable.read">
            <RequireFeature feature="timetable">
              <TimetableSetupPage />
            </RequireFeature>
          </RequirePermission>
        ),
      },
      {
        path: 'attendance',
        element: (
          <RequirePermission permission="attendance.read">
            <AttendancePage />
          </RequirePermission>
        ),
      },
      {
        path: 'attendance/students/:id',
        element: (
          <RequirePermission permission="attendance.read">
            <StudentAttendancePage />
          </RequirePermission>
        ),
      },
      // Student welfare: the behaviour log and the sick bay.
      {
        path: 'behaviour',
        element: (
          <RequirePermission permission="welfare.read">
            <BehaviourPage />
          </RequirePermission>
        ),
      },
      {
        path: 'sick-bay',
        element: (
          <RequirePermission permission={['welfare.read', 'health.manage']}>
            <SickBayPage />
          </RequirePermission>
        ),
      },
      {
        path: 'houses',
        element: (
          <RequirePermission permission="school.read">
            <HousesPage />
          </RequirePermission>
        ),
      },
      {
        path: 'alumni',
        element: (
          <RequirePermission permission="alumni.read">
            <AlumniPage />
          </RequirePermission>
        ),
      },
      ...(
        [
          ['fees', <FeesPage key="fees" />],
          ['fees/invoices/:id', <InvoicePage key="invoice" />],
          ['fees/receipts/:id', <ReceiptPage key="receipt" />],
          ['payments', <PaymentsPage key="payments" />],
          ['expenses', <ExpensesPage key="expenses" />],
          ['accounting', <AccountingPage key="accounting" />],
          ['result-pins', <ResultPinsPage key="result-pins" />],
        ] as const
      ).map(([path, page]) => ({
        path,
        element: <RequirePermission permission="finance.read">{page}</RequirePermission>,
      })),
      ...(
        [
          ['hr', <HrOverviewPage key="hr" />],
          ['hr/employees', <EmployeesPage key="employees" />],
          ['hr/leave', <LeavePage key="leave" />],
          ['hr/awards', <AwardsPage key="awards" />],
        ] as const
      ).map(([path, page]) => ({
        path,
        element: <RequirePermission permission="hr.read">{page}</RequirePermission>,
      })),
      // Payroll staff open an employee's record to set their pay, without needing hr.read.
      {
        path: 'hr/employees/:id',
        element: <RequirePermission permission={['hr.read', 'payroll.read']}><EmployeePage key="employee" /></RequirePermission>,
      },
      ...(
        [
          ['payroll', <PayrollPage key="payroll" />],
          ['payroll/runs/:id', <PayrollRunPage key="payroll-run" />],
          ['payroll/payslips/:id', <PayslipPage key="payslip" />],
        ] as const
      ).map(([path, page]) => ({
        path,
        element: (
          <RequirePermission permission="payroll.read">
            <RequireFeature feature="payroll">{page}</RequireFeature>
          </RequirePermission>
        ),
      })),
      {
        path: 'me/hr',
        element: (
          <RequirePermission permission="hr.self">
            <MyHrPage />
          </RequirePermission>
        ),
      },
      {
        path: 'me/payslips/:id',
        element: (
          <RequirePermission permission="hr.self">
            <PayslipPage self />
          </RequirePermission>
        ),
      },
      ...(
        [
          ['library', 'library.read', <LibraryPage key="library" />, 'library'],
          ['inventory', 'inventory.read', <InventoryPage key="inventory" />, 'inventory'],
          ['transport', 'transport.read', <TransportPage key="transport" />, 'transport'],
          ['transport/routes/:id', 'transport.read', <RoutePage key="route" />, 'transport'],
          // Live bus tracking: the driver's / bus assistant's phone screen.
          ['drive', 'transport.drive', <DriverPage key="drive" />, 'transport'],
          ['hostel', 'hostel.read', <HostelPage key="hostel" />, 'hostel'],
          ['reception', 'reception.read', <ReceptionPage key="reception" />, null],
          ['admissions', 'admissions.read', <AdmissionsPage key="admissions" />, null],
          ['admissions/new', 'admissions.manage', <ApplicationFormPage key="admissions-new" />, null],
          ['admissions/:id', 'admissions.read', <ApplicationPage key="admission" />, null],
          ['admissions/:id/edit', 'admissions.manage', <ApplicationFormPage key="admission-edit" />, null],
          ['admissions/:id/offer-letter', 'admissions.read', <OfferLetterPage key="offer-letter" />, null],
          ['certificates', 'documents.issue', <CertificatesPage key="certificates" />, null],
          ['certificates/:id', 'documents.issue', <CertificatePage key="certificate" />, null],
          ['id-cards', 'documents.issue', <IdCardsPage key="id-cards" />, null],
        ] as const
      ).map(([path, permission, page, feature]) => ({
        path,
        element: <RequirePermission permission={permission}>{feature ? <RequireFeature feature={feature}>{page}</RequireFeature> : page}</RequirePermission>,
      })),
      ...(
        [
          ['messages', 'comms.read', <MessagesPage key="messages" />],
          ['messages/new', 'comms.send', <ComposePage key="compose" />],
          ['messages/settings', 'comms.read', <CommsSettingsPage key="comms-settings" />],
          ['messages/whatsapp', 'comms.read', <WhatsappAssistantPage key="whatsapp-assistant" />],
          ['messages/sms-ussd', 'comms.read', <ParentLinesPage key="parent-lines" />],
          ['messages/birthdays', 'comms.manage', <BirthdaysPage key="birthdays" />],
          ['communication-book', 'commbook.write', <CommBookStaffPage key="comm-book" />],
          ['messages/:id', 'comms.read', <BroadcastPage key="broadcast" />],
          ['messages/:id/edit', 'comms.send', <ComposePage key="compose-edit" />],
        ] as const
      ).map(([path, permission, page]) => ({
        path,
        element: (
          <RequirePermission permission={permission}>
            <RequireFeature feature="messaging">{page}</RequireFeature>
          </RequirePermission>
        ),
      })),
      ...(
        [
          ['live', 'live.read', <LivePage key="live" />],
          ['live/settings', 'live.read', <LiveSettingsPage key="live-settings" />],
          ['live/:id', 'live.read', <LiveClassPage key="live-class" />],
          ['homework', 'homework.manage', <HomeworkPage key="homework" />],
          ['homework/:id', 'homework.manage', <SubmissionsPage key="homework-submissions" />],
        ] as const
      ).map(([path, permission, page]) => ({
        path,
        element: (
          <RequirePermission permission={permission}>
            <RequireFeature feature="live_classes">{page}</RequireFeature>
          </RequirePermission>
        ),
      })),
      {
        path: 'website',
        element: (
          <RequirePermission permission="website.manage">
            <RequireFeature feature="website">
              <WebsiteLayout />
            </RequireFeature>
          </RequirePermission>
        ),
        children: [
          { index: true, element: <WebsiteOverviewTab /> },
          { path: 'pages', element: <WebsitePagesTab /> },
          { path: 'news', element: <WebsiteNewsTab /> },
          { path: 'gallery', element: <WebsiteGalleryTab /> },
          { path: 'downloads', element: <WebsiteDownloadsTab /> },
          { path: 'teachers', element: <WebsiteTeachersTab /> },
          { path: 'events', element: <WebsiteEventsTab /> },
          { path: 'inbox', element: <WebsiteInboxTab /> },
          { path: 'result-codes', element: <WebsiteCodesTab /> },
        ],
      },
      // Everyone in the school: staff, parents and students.
      {
        path: 'learning',
        element: (
          <RequireFeature feature="live_classes">
            <LearningPage />
          </RequireFeature>
        ),
      },
      ...(['homework', 'live', 'notes'] as const).map((view) => ({
        path: `learning/${view}`,
        element: (
          <RequireFeature feature="live_classes">
            <LearningPage view={view} />
          </RequireFeature>
        ),
      })),
      {
        path: 'learning/homework/:id',
        element: (
          <RequireFeature feature="live_classes">
            <AssignmentPage />
          </RequireFeature>
        ),
      },
      // Study materials: teachers share with their classes; students and parents read them.
      {
        path: 'materials',
        element: (
          <RequirePermission permission={['homework.manage', 'curriculum.manage', 'academics.manage']}>
            <MaterialsPage />
          </RequirePermission>
        ),
      },
      { path: 'learning/materials', element: <RequirePermission permission={['family.manage', 'learning.use']}><MaterialsLibraryPage /></RequirePermission> },
      // Learning modules: teachers' modules, library and weekly workbook; students' self-paced lessons and live class check-ins.
      { path: 'modules', element: <RequirePermission permission={['lessons.manage', 'homework.manage', 'academics.manage', 'curriculum.manage', 'results.publish', 'lessons.approve']}><ModulesPage /></RequirePermission> },
      { path: 'modules/:id', element: <RequirePermission permission={['lessons.manage', 'homework.manage', 'academics.manage', 'curriculum.manage', 'results.publish', 'lessons.approve']}><ModulePage /></RequirePermission> },
      { path: 'workbook', element: <RequirePermission permission={['lessons.manage', 'homework.manage', 'academics.manage', 'curriculum.manage', 'results.publish', 'lessons.approve']}><WorkbookPage /></RequirePermission> },
      { path: 'my-lessons', element: <RequirePermission permission="learning.use"><MyLessonsPage /></RequirePermission> },
      { path: 'my-lessons/live/:sessionId', element: <RequirePermission permission="learning.use"><LiveCheckInPage /></RequirePermission> },
      { path: 'my-lessons/:id', element: <RequirePermission permission="learning.use"><MyLessonPage /></RequirePermission> },
      // EduGames: the hub, each game (lazy-loaded) and the weekly leaderboards.
      { path: 'games', element: <RequirePermission permission="learning.use"><GamesPage /></RequirePermission> },
      { path: 'games/leaderboard', element: <RequirePermission permission="learning.use"><GamesLeaderboardPage /></RequirePermission> },
      { path: 'games/play/:game', element: <RequirePermission permission="learning.use"><GamesPlayPage /></RequirePermission> },
      // Phase 15: the student's learning companion and Exam Academy, and the parent's family page.
      ...(
        [
          ['learn', <LearnHomePage key="learn" />],
          ['learn/tutor/:conversationId?', <TutorPage key="tutor" />],
          ['learn/progress', <LearnProgressPage key="progress" />],
          ['learn/plans', <StudyPlansPage key="plans" />],
          ['learn/flashcards', <FlashcardsPage key="flashcards" />],
          ['learn/attempts/:id', <AttemptPage key="attempt" />],
          ['learn/exams', <ExamAcademyPage key="exams" />],
          ['learn/sittings/:id', <SittingPage key="sitting" />],
          // WAEC Practical Academy: lessons, quick checks and virtual labs.
          ['learn/practicals', <PracticalHubPage key="practicals" />],
          ['learn/practicals/categories/:category', <PracticalCategoryPage key="practical-category" />],
          ['learn/practicals/subjects/:subject', <PracticalSubjectPage key="practical-subject" />],
          ['learn/practicals/lesson/:id', <PracticalLessonPage key="practical-lesson" />],
          ['learn/practicals/labs/:id', <PracticalLabPage key="practical-lab" />],
        ] as const
      ).map(([path, page]) => ({ path, element: <RequirePermission permission="learning.use">{page}</RequirePermission> })),
      // Phase 23: careers guidance for students (and the staff overview below).
      ...(
        [
          ['careers', <CareersHomePage key="careers" />],
          ['careers/library', <CareerLibraryPage key="career-library" />],
          ['careers/library/:slug', <CareerPage key="career" />],
          ['careers/quiz', <CareerQuizPage key="career-quiz" />],
          ['careers/results', <CareerResultsPage key="career-results" />],
          ['careers/advisor', <TrackAdvisorPage key="career-advisor" />],
          ['careers/counsellor/:conversationId?', <CounsellorPage key="career-counsellor" />],
          ['careers/plan', <CareerPlanPage key="career-plan" />],
        ] as const
      ).map(([path, page]) => ({ path, element: <RequirePermission permission="learning.use">{page}</RequirePermission> })),
      // Phase 24: JAMB & universities (JAMB's brochure) — students, parents and school staff.
      ...(
        [
          ['careers/jamb', <JambOverviewPage key="jamb" />],
          ['careers/jamb/institutions', <JambInstitutionsPage key="jamb-institutions" />],
          ['careers/jamb/institutions/:id', <JambInstitutionPage key="jamb-institution" />],
          ['careers/jamb/programmes', <JambProgrammesPage key="jamb-programmes" />],
          ['careers/jamb/courses/:id', <JambCoursePage key="jamb-course" />],
          ['careers/jamb/check', <JambCheckPage key="jamb-check" />],
          ['careers/jamb/syllabus', <JambSyllabusPage key="jamb-syllabus" />],
          ['careers/jamb/syllabus/:subject', <JambSubjectPage key="jamb-subject" />],
          ['careers/jamb/faq', <JambFaqPage key="jamb-faq" />],
        ] as const
      ).map(([path, page]) => ({ path, element: <RequirePermission permission={['learning.use', 'family.manage', 'school.read']}>{page}</RequirePermission> })),
      { path: 'careers-guidance', element: <RequirePermission permission="students.read"><CareersGuidancePage /></RequirePermission> },
      { path: 'class-insights', element: <RequirePermission permission={['academics.read', 'homework.manage']}><ClassInsightsPage /></RequirePermission> },
      // Teachers' view of the Practical Academy (labs, practical questions, reviews).
      { path: 'practical-work', element: <RequirePermission permission={['academics.read', 'homework.manage']}><PracticalTeachingPage /></RequirePermission> },
      { path: 'practical-work/attempts/:id', element: <RequirePermission permission={['academics.read', 'homework.manage']}><PracticalReviewPage /></RequirePermission> },
      // School success dashboard and term impact report (API: school.read + results.publish).
      { path: 'success', element: <RequirePermission permission="results.publish"><SuccessPage /></RequirePermission> },
      { path: 'success/report', element: <RequirePermission permission="results.publish"><SuccessReportPage /></RequirePermission> },
      // Returns & census: ASC-style tables for state returns (API: school.read + students.read + staff.read).
      { path: 'returns', element: <RequirePermission permission="students.read"><ReturnsPage /></RequirePermission> },
      { path: 'gate/passes', element: <RequirePermission permission={['reception.manage', 'attendance.manage', 'documents.issue']}><GatePassesPage /></RequirePermission> },
      { path: 'family', element: <RequirePermission permission="family.manage"><FamilyPage /></RequirePermission> },
      { path: 'family/children/:id', element: <RequirePermission permission="family.manage"><ChildProgressPage /></RequirePermission> },
      { path: 'ask', element: <RequirePermission permission="ai.use"><AskSchoolPage /></RequirePermission> },
      // The family portal ("My school"): /school/<section>/<studentId>; bare section links open the last child viewed.
      ...(
        [
          ['school', <PortalRedirect key="p-home" section="overview" />],
          ['school/attendance', <PortalRedirect key="p-att" section="attendance" />],
          ['school/results', <PortalRedirect key="p-res" section="results" />],
          ['school/calendar', <PortalRedirect key="p-cal" section="calendar" />],
          ['school/downloads', <PortalRedirect key="p-dl" section="downloads" />],
          ['school/:studentId', <PortalOverviewPage key="p-overview" />],
          ['school/attendance/:studentId', <PortalAttendancePage key="p-attendance" />],
          ['school/results/:studentId', <PortalResultsPage key="p-results" />],
          ['school/results/:studentId/:termId', <PortalReportCardPage key="p-card" />],
          ['school/calendar/:studentId', <PortalCalendarPage key="p-calendar" />],
          ['school/downloads/:studentId', <PortalDownloadsPage key="p-downloads" />],
          ['school/welfare', <PortalRedirect key="p-wel" section="welfare" />],
          ['school/welfare/:studentId', <PortalWelfarePage key="p-welfare" />],
          ['school/learning', <PortalRedirect key="p-lu" section="learning" />],
          ['school/learning/:studentId', <PortalLearningUpdatesPage key="p-learning" />],
          ['school/learning/:studentId/:updateId', <PortalLearningUpdatePage key="p-learning-one" />],
          ['school/timetable', <PortalRedirect key="p-tt" section="timetable" />],
          ['school/timetable/:studentId', <PortalTimetablePage key="p-timetable" />],
        ] as const
      ).map(([path, page]) => ({ path, element: <RequirePermission permission={['family.manage', 'learning.use']}>{page}</RequirePermission> })),
      // Fees and the Careers tab are for parents only.
      ...(
        [
          ['school/book', <PortalRedirect key="p-book" section="book" />],
          ['school/book/:studentId', <PortalBookPage key="p-book-one" />],
          ['school/fees', <PortalRedirect key="p-fee" section="fees" />],
          ['school/fees/:studentId', <PortalFeesPage key="p-fees" />],
          ['school/fees/:studentId/receipt/:paymentId', <PortalReceiptPage key="p-receipt" />],
          ['school/careers', <PortalRedirect key="p-car" section="careers" />],
          ['school/careers/:studentId', <PortalCareersPage key="p-careers" />],
        ] as const
      ).map(([path, page]) => ({ path, element: <RequirePermission permission="family.manage">{page}</RequirePermission> })),
      {
        path: 'support',
        element: (
          <RequirePermission permission="support.use">
            <SupportPage />
          </RequirePermission>
        ),
      },
      {
        path: 'support/:id',
        element: (
          <RequirePermission permission="support.use">
            <SchoolTicketPage />
          </RequirePermission>
        ),
      },
      {
        path: 'sponsorships',
        element: (
          <RequirePermission permission="sponsorship.manage">
            <SponsorshipsPage />
          </RequirePermission>
        ),
      },
      {
        path: 'knowledge',
        element: (
          <RequirePermission permission="knowledge.manage">
            <KnowledgePage />
          </RequirePermission>
        ),
      },
      { path: 'noticeboard', element: <NoticeboardPage /> },
      { path: 'calendar', element: <CalendarPage /> },
      {
        path: 'settings',
        element: <SettingsLayout />,
        children: [
          {
            index: true,
            element: (
              <RequirePermission permission="school.read">
                <SchoolProfilePage />
              </RequirePermission>
            ),
          },
          {
            path: 'users',
            element: (
              <RequirePermission permission="users.read">
                <UsersPage />
              </RequirePermission>
            ),
          },
          {
            path: 'portal',
            element: (
              <RequirePermission permission="school.read">
                <PortalSettingsPage />
              </RequirePermission>
            ),
          },
          {
            path: 'roles',
            element: (
              <RequirePermission permission="roles.manage">
                <RolesPage />
              </RequirePermission>
            ),
          },
          {
            path: 'audit',
            element: (
              <RequirePermission permission="audit.read">
                <AuditPage />
              </RequirePermission>
            ),
          },
          {
            path: 'billing',
            element: (
              <RequirePermission permission="billing.manage">
                <SchoolBillingPage />
              </RequirePermission>
            ),
          },
          // Two-step sign-in: every signed-in user, with or without a school.
          { path: 'security', element: <SecurityPage /> },
          {
            path: 'backup',
            element: (
              <RequirePermission permission="school.manage">
                <BackupPage />
              </RequirePermission>
            ),
          },
          {
            path: 'returns',
            element: (
              <RequirePermission permission="school.read">
                <CensusProfilePage />
              </RequirePermission>
            ),
          },
          {
            path: 'data-protection',
            element: (
              <RequirePermission permission="school.read">
                <DataProtectionPage />
              </RequirePermission>
            ),
          },
          // Parents: what they agreed to, and withdrawing it.
          { path: 'privacy', element: <MyPrivacyPage /> },
        ],
      },
      // The SaaS operator console: platform staff only, each area gated by role (PLATFORM_AREAS).
      ...(
        [
          ['platform', 'overview', <ConsoleOverviewPage key="console" />],
          ['platform/schools', 'schools', <ConsoleSchoolsPage key="schools" />],
          ['platform/schools/:id', 'schools', <ConsoleSchoolPage key="school" />],
          ['platform/branches', 'schools', <ConsoleBranchesPage key="branches" />],
          ['platform/billing', 'billing', <ConsoleBillingPage key="billing" />],
          ['platform/subscriptions', 'billing', <ConsoleSubscriptionsPage key="subscriptions" />],
          ['platform/plans', 'plans', <ConsolePlansPage key="plans" />],
          ['platform/usage', 'usage', <ConsoleUsagePage key="usage" />],
          ['platform/domains', 'domains', <ConsoleDomainsPage key="domains" />],
          ['platform/support', 'support', <ConsoleSupportPage key="support" />],
          ['platform/support/:id', 'support', <ConsoleTicketPage key="ticket" />],
          ['platform/health', 'health', <ConsoleHealthPage key="health" />],
          ['platform/flags', 'flags', <ConsoleFlagsPage key="flags" />],
          ['platform/audit', 'audit', <ConsoleAuditPage key="audit" />],
          ['platform/team', undefined, <ConsoleTeamPage key="team" />],
          ['platform/revenue', 'commerce', <ConsoleRevenuePage key="revenue" />],
          ['platform/unit-economics', 'commerce', <ConsoleUnitEconomicsPage key="unit-economics" />],
          ['platform/products', 'commerce', <ConsoleProductsPage key="products" />],
          ['platform/family', 'commerce', <ConsoleFamilyPage key="family" />],
          ['platform/content', 'content', <ConsoleContentPage key="content" />],
          ['platform/careers', 'content', <ConsoleCareersPage key="careers" />],
          ['platform/success', 'overview', <PilotSchoolsPage key="pilot-schools" />],
          ['platform/census', 'overview', <CensusAggregatePage key="census" />],
          ['platform/ambassadors', 'billing', <ConsoleAmbassadorsPage key="ambassadors" />],
        ] as const
      ).map(([path, area, page]) => ({
        path,
        element: <RequirePlatform area={area}>{page}</RequirePlatform>,
      })),
      {
        path: 'platform/ai',
        element: (
          <RequirePlatform superAdmin>
            <ConsoleAiModelsPage />
          </RequirePlatform>
        ),
      },
      {
        path: 'platform/parent-lines',
        element: (
          <RequirePlatform superAdmin>
            <ConsoleParentLinesPage />
          </RequirePlatform>
        ),
      },
      { path: 'platform/tenants', element: <Navigate to="/platform/schools" replace /> },
      ...Object.keys(UPCOMING_MODULES).map((path) => ({
        path: path.slice(1),
        element: <ComingSoonPage path={path} />,
      })),
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]));
