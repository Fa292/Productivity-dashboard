import { Component } from 'react'
import { Icons } from './Icons.jsx'

// Catches render-time crashes anywhere below it and shows a branded recovery
// screen instead of a blank page. Recovery uses full navigation/reload rather
// than router links, so it works even when the crash came from routing itself.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    // A real deployment forwards this to an error-reporting service.
    console.error('Unhandled application error:', error, info)
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children
    }

    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-gray-100 px-4 py-16 text-center text-gray-900 dark:bg-gray-950 dark:text-white">
        <div className="flex items-center gap-2.5">
          <Icons.Logo aria-hidden="true" className="h-10 w-10" />
          <span className="text-xl font-bold tracking-tight">Helix</span>
        </div>

        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Something went wrong</h1>
          <p className="mx-auto mt-3 max-w-md text-base leading-7 text-gray-500 dark:text-gray-400">
            An unexpected error interrupted the page. Reloading usually fixes it. If it keeps
            happening, please let us know.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex h-12 items-center justify-center rounded-xl bg-indigo-600 px-5 text-base font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-950"
          >
            Reload page
          </button>
          <a
            href="/"
            className="inline-flex h-12 items-center justify-center rounded-xl border border-gray-200 bg-white px-5 text-base font-medium text-gray-900 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700 dark:focus-visible:ring-offset-gray-950"
          >
            Go home
          </a>
        </div>
      </main>
    )
  }
}
