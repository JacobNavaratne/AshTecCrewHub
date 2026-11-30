import { Link, useLocation } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';

/**
 * Ticket edf7bbb6: every unknown URL used to redirect silently to the home
 * page, so a mistyped link, an old bookmark or a crew-only page opened while
 * signed out all looked like the site had just ignored you. Say what happened
 * and give people somewhere to go.
 */
export default function NotFound({ signedOut = false }: { signedOut?: boolean }) {
  const { pathname } = useLocation();
  return (
    <section className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border bg-card">
        <Compass className="h-6 w-6 text-primary-text" />
      </div>
      <h1 className="mt-5 text-3xl font-bold tracking-tight">That page is not here</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Nothing lives at <span className="font-mono break-all">{pathname}</span>.
        {signedOut
          ? ' It may be a crew-only page, in which case signing in first will get you there.'
          : ' The link may be old, or the page may have moved.'}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full border bg-card px-4 py-2 text-sm font-medium hover:bg-muted"
        >
          <ArrowLeft className="h-4 w-4" /> {signedOut ? 'Back to the site' : 'Back to the dashboard'}
        </Link>
        {signedOut ? (
          <>
            <Link to="/signin" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Sign in</Link>
            <Link to="/calendar" className="rounded-full border bg-card px-4 py-2 text-sm font-medium hover:bg-muted">Public calendar</Link>
          </>
        ) : (
          <>
            <Link to="/my-events" className="rounded-full border bg-card px-4 py-2 text-sm font-medium hover:bg-muted">My events</Link>
            <Link to="/calendar" className="rounded-full border bg-card px-4 py-2 text-sm font-medium hover:bg-muted">Calendar</Link>
          </>
        )}
      </div>
    </section>
  );
}
