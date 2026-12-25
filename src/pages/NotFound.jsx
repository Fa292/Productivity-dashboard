import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../context/Authcontext.jsx'
import { Icons } from '../components/Icons.jsx'

// A branded catch-all. Signed-in visitors are pointed back into the workspace;
// everyone else is pointed at sign-in.
export default function NotFound() {
  const { status } = useContext(AuthContext)
  const signedIn = status === 'authenticated'
  const destination = signedIn ? '/dashboard' : '/login'
  const destinationLabel = signedIn ? 'Back to dashboard' : 'Back to sign in'

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-gray-100 px-4 py-16 text-center text-gray-900 dark:bg-gray-950 dark:text-white">
      <Link
        to={destination}
        aria-label="Helix"
        className="flex items-center gap-2.5 rounded-sm transition-colors hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:hover:text-indigo-400 dark:focus-visible:ring-offset-gray-950"
      >
        <Icons.Logo aria-hidden="true" className="h-10 w-10" />
        <span className="text-xl font-bold tracking-tight">Helix</span>
      </Link>

      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
          404
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          This page wandered off
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base leading-7 text-gray-500 dark:text-gray-400">
          The page you’re looking for doesn’t exist or may have moved. Let’s get you back to familiar
          ground.
        </p>
      </div>

      <Link
        to={destination}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-base font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-950"
      >
        {destinationLabel}
        <Icons.ArrowRight aria-hidden="true" className="h-4 w-4" />
      </Link>
    </main>
  )
}
