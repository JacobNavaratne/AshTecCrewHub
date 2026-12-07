import { pv } from './lib/preview';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth, logout } from '#auth';
import { getMe } from '#api';
import { Toaster } from '@project/components/ui/sonner';
import { Button } from '@project/components/ui/button';
import { Loader2 } from 'lucide-react';
const PublicHome = lazy(() => import('./pages/public/Home'));
const PublicProductions = lazy(() => import('./pages/public/Productions'));
const PublicAbout = lazy(() => import('./pages/public/About'));
const PublicJoin = lazy(() => import('./pages/public/Join'));
const PublicSignIn = lazy(() => import('./pages/public/SignIn'));
const NotFound = lazy(() => import('./pages/NotFound'));
const PublicApps = lazy(() => import('./pages/public/Apps'));
const PublicPrivacy = lazy(() => import('./pages/public/Privacy'));
const Home = lazy(() => import('./pages/Home'));
const PublicCalendar = lazy(() => import('./pages/PublicCalendar'));
const PublicParents = lazy(() => import('./pages/PublicParents'));
import AppShell from './components/AppShell';
import DialogHost from './lib/dialogs';
const MyEvents = lazy(() => import('./pages/MyEvents'));
const StaffHub = lazy(() => import('./pages/StaffHub'));
const Attendance = lazy(() => import('./pages/Attendance'));
const Profile = lazy(() => import('./pages/Profile'));
const StageLayout = lazy(() => import('./pages/StageLayout'));
const AdminOverview = lazy(() => import('./pages/admin/AdminOverview'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const AdminEvents = lazy(() => import('./pages/admin/AdminEvents'));
const AdminMembers = lazy(() => import('./pages/admin/AdminMembers'));
const EmailLog = lazy(() => import('./pages/admin/EmailLog'));
const Support = lazy(() => import('./pages/admin/Support'));
const AdminPresence = lazy(() => import('./pages/admin/AdminPresence'));
const ServerDiagnostics = lazy(() => import('./pages/admin/ServerDiagnostics'));
const AdminAudioDeck = lazy(() => import('./pages/admin/AdminAudioDeck'));
const Tools = lazy(() => import('./pages/Tools'));
const Calendar = lazy(() => import('./pages/Calendar'));
const Schedule = lazy(() => import('./pages/Schedule'));
const ApprovePresence = lazy(() => import('./pages/ApprovePresence'));
const Ticket = lazy(() => import('./pages/admin/Ticket'));
const Announcements = lazy(() => import('./pages/Announcements'));
const Documents = lazy(() => import('./pages/Documents'));
const Contacts = lazy(() => import('./pages/Contacts'));
const Analytics = lazy(() => import('./pages/Analytics'));
import { usePageViews } from './lib/tracker';
const AdminMcp = lazy(() => import('./pages/admin/AdminMcp'));
const Mascot = lazy(() => import('./pages/Mascot'));
const Memories = lazy(() => import('./pages/Memories'));
const OpenCode = lazy(() => import('./pages/OpenCode'));
const ShowWorkspace = lazy(() => import('./pages/ShowWorkspace'));
import LoginCat from './components/LoginCat';
import PwaWelcome from './components/PwaWelcome';
const LiveShowDash = lazy(() => import('./pages/live/LiveShowDash'));
const ShowDashVideo = lazy(() => import('./pages/live/ShowDashVideo'));
const LiveShowAdmin = lazy(() => import('./pages/admin/LiveShowAdmin'));
const Widget = lazy(() => import('./pages/Widget'));
const Watch = lazy(() => import('./pages/Watch'));
const CallSheet = lazy(() => import('./pages/CallSheet'));
import { MeContext, type Me, type Mentor } from './lib/me';
import { applyAccessibilityPrefs } from './lib/uiPrefs';
import { noteAppVersion } from './lib/appVersion';
const ThemeBuilder = lazy(() => import('./pages/ThemeBuilder'));
import { applyChoice } from './lib/theme';
import { applyFont, getFont } from './lib/fonts';

// Ticket 8051f385: apply the saved density (roomy/compact) before first paint
// so the layout does not flash the default. Batch 6 folds density, text scale
// and high contrast into one call so all three land before the first paint.
applyAccessibilityPrefs();
// The Mac app opens the site as /?app=1.1; remember which copy this browser has.
noteAppVersion();
// Apply the saved accent before first paint so the app never flashes the default.
// The theme owns colour now (ticket 1bbe2d65); the accent picker is gone.
// Ticket 1bbe2d65: then the theme, so it wins over the accent when it is not the
// original look. Both run before the first paint for the same reason.
applyChoice();
// Tickets e3d9578f and 00bdfc48: the font people picked, before first paint.
applyFont(getFont());

const Spinner = () => (
  <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary-text" /></div>
);

/**
 * Ticket e3104a82: pages are loaded per route (`lazy` above), so the first tap
 * on a page the browser has not visited yet fetches a small chunk. This holds
 * its space while that happens instead of showing a blank frame.
 */
const RouteFallback = () => (
  <div className="min-h-[50vh] flex items-center justify-center" role="status" aria-live="polite">
    <Loader2 className="h-6 w-6 animate-spin text-primary-text" aria-hidden />
    <span className="sr-only">Loading this page</span>
  </div>
);

function SignedIn() {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const [mentor, setMentor] = useState<Mentor | null>(null);
  const [supportAwaiting, setSupportAwaiting] = useState(0);
  const [liveShowActive, setLiveShowActive] = useState(false);
  const [specialNote, setSpecialNote] = useState<string | null>(null);
  const [notificationPrefs, setNotificationPrefs] = useState<Record<string, boolean>>({});
  const refreshMe = useCallback(async () => {
    const r = await getMe(pv());
    setMe(r.member);
    setMentor(r.mentor ?? null);
    setSupportAwaiting(r.supportAwaiting ?? 0);
    setLiveShowActive(!!r.liveShowActive);
    setSpecialNote(r.specialNote ?? null);
    setNotificationPrefs(r.notificationPrefs ?? {});
  }, []);
  useEffect(() => { refreshMe(); }, [refreshMe]);

  if (me === undefined) return <Spinner />;
  if (me === null)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="max-w-sm text-muted-foreground">Your email isn’t on the AshTec crew list yet. Ask a crew admin to add you.</p>
        <Button variant="outline" onClick={() => logout()}>Sign out</Button>
        <LoginCat />
      </div>
    );

  return (
    <MeContext.Provider value={{ me, mentor, refreshMe, supportAwaiting, liveShowActive, specialNote, notificationPrefs }}>
      <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* QR approval links must survive sign-in, so every signed-in crew member can land here. */}
        <Route path="/a/:token" element={<ApprovePresence />} />
        {/* The live show dashboard lives outside the shell; it keeps only its own back button. */}
        <Route path="/show-dash" element={<LiveShowDash />} />
            <Route path="/show-dash-video" element={<ShowDashVideo />} />
        {/* Batch 6: the compact widget and the watch companion are their own
            minimal surfaces, so they render outside the shell too. */}
        <Route path="/widget" element={<Widget />} />
        <Route path="/watch" element={<Watch />} />
      <Route path="/opencode" element={<OpenCode />} />
      <Route path="/apps" element={<PublicApps />} />
      <Route path="/privacy" element={<PublicPrivacy />} />
      <Route path="/github" element={<Navigate to="https://github.com/JacobNavaratne/AshTecCrewHub" replace />} />
      <Route path="/gh" element={<Navigate to="https://github.com/JacobNavaratne/AshTecCrewHub" replace />} />
        <Route element={<AppShell />}>
          {/* One home for everyone (ticket 601e9c1d): the dashboard is the
              landing page for every signed-in member, and its contents broaden
              with the role rather than the route changing. */}
          <Route path="/" element={<Home />} />
          <Route path="/my-events" element={<MyEvents />} />
          {/* The team roster: staff see it, admins asked for it too. `/roster`
              is kept as an alias so old links keep working. */}
          {(me.isStaff || me.isAdmin) && !me.isContractor && <Route path="/team" element={<StaffHub />} />}
          {me.isAdmin && !me.isContractor && <Route path="/roster" element={<StaffHub />} />}
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/profile" element={<Profile />} />
          {/* Ticket 00c0715c: contractors never get the stage layout. */}
          <Route path="/stage" element={me.isContractor ? <Navigate to="/" replace /> : <StageLayout />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/schedule" element={<Schedule />} />
          {/* The parents page is public, but crew need to open it too (sidebar). */}
          <Route path="/parents" element={<PublicParents inShell />} />
          <Route path="/announcements" element={<Announcements />} />
          {/* Ticket 7958eb6c: links shared with the crew, or with named people. */}
          <Route path="/documents" element={<Documents />} />
          {/* Ticket 19ffa650: the sheet the Settings switch kept pointing at. */}
          <Route path="/contacts" element={<Contacts />} />
        {/* Ticket 1bbe2d65: six looks, a palette each, and five of your own. */}
        <Route path="/theme" element={<ThemeBuilder />} />
          {/* What people look at: counts for everyone, names and campaigns for admins. */}
          <Route path="/analytics" element={<Analytics />} />
          {/* Batch 8: the mascot and the show memories wall. */}
          <Route path="/mascot" element={<Mascot />} />
          <Route path="/memories" element={<Memories />} />
          <Route path="/show/:showId" element={<ShowWorkspace />} />
          {/* Batch 6: printable call sheet (rendered in the shell so nav works
              on screen; @media print hides the chrome). */}
          <Route path="/show/:showId/sheet" element={<CallSheet />} />
          <Route path="/tools" element={<Tools />} />
          {me.isAdmin && <Route path="/admin" element={<AdminOverview />} />}
          {me.isAdmin && <Route path="/admin/settings" element={<AdminSettings />} />}
          {me.isAdmin && <Route path="/admin/events" element={<AdminEvents />} />}
          {me.isAdmin && <Route path="/admin/members" element={<AdminMembers />} />}
          {me.isAdmin && <Route path="/admin/emails" element={<EmailLog />} />}
          {me.isAdmin && <Route path="/admin/support" element={<Support />} />}
          {(me.isAdmin || me.isStaff) && <Route path="/admin/attendance" element={<AdminPresence />} />}
          {me.isAdmin && <Route path="/admin/diagnostics" element={<ServerDiagnostics />} />}
          {me.isAdmin && <Route path="/admin/audio-deck" element={<AdminAudioDeck />} />}
          {me.isAdmin && <Route path="/admin/mcp" element={<AdminMcp />} />}
          {me.isAdmin && <Route path="/admin/live-show" element={<LiveShowAdmin />} />}
          {me.isAdmin && <Route path="/admin/support/:ticketId" element={<Ticket />} />}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      </Suspense>
    </MeContext.Provider>
  );
}

/**
 * Counts one page view per route change, for the analytics page. It sits inside
 * the router and outside both shells, so signed-out visits to the public pages
 * are counted too, which is the whole point of it.
 */
function ViewTracker() {
  usePageViews();
  return null;
}

export default function App() {
  const { user, isLoading } = useAuth();
  return (
    <BrowserRouter>
      <ViewTracker />
      <DialogHost />
      {isLoading ? <Spinner /> : user ? <SignedIn /> : <SignedOut />}
      <Toaster />
      <PwaWelcome />
    </BrowserRouter>
  );
}

/** Signed-out routes. The marketing site is public; /calendar and /parents are public on purpose. */
function SignedOut() {
  return (
    <Suspense fallback={<Spinner />}>
    <Routes>
      <Route path="/" element={<PublicHome />} />
      <Route path="/productions" element={<PublicProductions />} />
      <Route path="/about" element={<PublicAbout />} />
      <Route path="/join" element={<PublicJoin />} />
      <Route path="/signin" element={<PublicSignIn />} />
      <Route path="/apps" element={<PublicApps />} />
      <Route path="/privacy" element={<PublicPrivacy />} />
      <Route path="/calendar" element={<PublicCalendar />} />
      <Route path="/parents" element={<PublicParents />} />
      {/* A phone camera can open an approval link before the admin is signed in. */}
      <Route path="/a/:token" element={<ApprovePresence />} />
      {/* The live show dashboard is public; a code unlocks it when the show is on. */}
      <Route path="/show-dash" element={<LiveShowDash />} />
      <Route path="/opencode" element={<OpenCode />} />
      <Route path="/github" element={<Navigate to="https://github.com/JacobNavaratne/AshTecCrewHub" replace />} />
      <Route path="/gh" element={<Navigate to="https://github.com/JacobNavaratne/AshTecCrewHub" replace />} />
      <Route path="*" element={<NotFound signedOut />} />
    </Routes>
    </Suspense>
  );
}
