import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'

export function TrackerPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-[92rem] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        <h1 className="border-b border-slate-800 pb-5 text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h1>
        <div className="mt-6 max-w-5xl space-y-8">{children}</div>
      </div>
    </main>
  )
}

export function TrackerLoadError({ subject, retry }: { subject: string; retry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 border-y border-slate-800 py-4">
      <p className="text-sm text-slate-300">Couldn’t load {subject}.</p>
      <Button type="button" size="sm" variant="outline" className="dark" onClick={retry}>
        Try again
      </Button>
    </div>
  )
}
