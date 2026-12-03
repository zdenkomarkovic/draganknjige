'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'

interface Props {
  total: number
  pageSize?: number
}

export default function Pagination({ total, pageSize = 24 }: Props) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const currentPage = Math.max(1, parseInt(searchParams.get('page') ?? '1') || 1)
  const totalPages = Math.ceil(total / pageSize)

  if (totalPages <= 1) return null

  // Pravi <a href> linkovi: pretraživači ne klikću dugmad, pa bez linkova ne vide stranice posle prve
  function hrefFor(page: number) {
    const params = new URLSearchParams(searchParams.toString())
    if (page === 1) {
      params.delete('page')
    } else {
      params.set('page', String(page))
    }
    const qs = params.toString()
    return qs ? `${pathname}?${qs}` : pathname
  }

  // 5 stranica oko trenutne, prva, poslednja i skokovi (±10, ±100) da duboke stranice budu blizu
  const wanted = new Set([1, totalPages])
  for (const d of [-100, -10, -2, -1, 0, 1, 2, 10, 100]) {
    const n = currentPage + d
    if (n >= 1 && n <= totalPages) wanted.add(n)
  }
  const pages: (number | '...')[] = []
  let previous = 0
  for (const n of [...wanted].sort((x, y) => x - y)) {
    if (n - previous > 1) pages.push('...')
    pages.push(n)
    previous = n
  }

  const arrow = 'px-3 py-2 text-sm border border-gray-200 rounded-lg transition-colors'

  return (
    <nav aria-label="Stranice" className="flex flex-wrap items-center justify-center gap-1 mt-12">
      {currentPage > 1 ? (
        <Link href={hrefFor(currentPage - 1)} prefetch={false} rel="prev" aria-label="Prethodna stranica" className={`${arrow} hover:border-brand`}>
          ←
        </Link>
      ) : (
        <span className={`${arrow} opacity-30`}>←</span>
      )}

      {pages.map((p, i) =>
        p === '...' ? (
          <span key={`dots-${i}`} className="px-2 py-2 text-sm text-gray-400">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={hrefFor(p)}
            prefetch={false}
            aria-current={p === currentPage ? 'page' : undefined}
            className={`min-w-[36px] text-center px-3 py-2 text-sm border rounded-lg transition-colors ${
              p === currentPage
                ? 'bg-brand text-white border-black'
                : 'border-gray-200 hover:border-brand'
            }`}
          >
            {p}
          </Link>
        )
      )}

      {currentPage < totalPages ? (
        <Link href={hrefFor(currentPage + 1)} prefetch={false} rel="next" aria-label="Sledeća stranica" className={`${arrow} hover:border-brand`}>
          →
        </Link>
      ) : (
        <span className={`${arrow} opacity-30`}>→</span>
      )}
    </nav>
  )
}
