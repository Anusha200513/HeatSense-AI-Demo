import { Sun } from 'lucide-react'

function App() {
  return (
    <div className="min-h-screen bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100">
      <header className="border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-2">
          <Sun className="h-6 w-6 text-amber-500" />
          <h1 className="text-lg font-semibold">Smart Heatwave Response System</h1>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-6">
          <p>Project scaffold is ready. Tailwind CSS is configured.</p>
        </div>
      </main>
    </div>
  )
}

export default App