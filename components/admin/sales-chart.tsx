'use client'

import { useMemo, useState } from 'react'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { formatPrice } from '@/lib/catalog'
import { cn } from '@/lib/utils'

export type SalesPoint = {
  label: string
  currentRevenue: number
  previousRevenue: number
  orders: number
}

type SalesChartProps = {
  monthlySeries: SalesPoint[]
  annualSeries: SalesPoint[]
  currentYear: number
  previousYear: number
}

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return ''
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i]
    const p1 = points[i + 1]
    const cx = (p0.x + p1.x) / 2
    path += ` C ${cx.toFixed(2)} ${p0.y.toFixed(2)}, ${cx.toFixed(2)} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`
  }
  return path
}

function buildAreaPath(
  points: Array<{ x: number; y: number }>,
  baselineY: number,
): string {
  if (points.length === 0) return ''
  const line = buildSmoothPath(points)
  const last = points[points.length - 1]
  const first = points[0]
  return `${line} L ${last.x.toFixed(2)} ${baselineY.toFixed(2)} L ${first.x.toFixed(2)} ${baselineY.toFixed(2)} Z`
}

function formatAxisCompact(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`
  return String(value)
}

export function SalesChart({
  monthlySeries,
  annualSeries,
  currentYear,
  previousYear,
}: SalesChartProps) {
  const [period, setPeriod] = useState<'monthly' | 'annual'>('monthly')
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)

  const series = period === 'monthly' ? monthlySeries : annualSeries
  const primaryLabel =
    period === 'monthly' ? `Ventes ${currentYear}` : 'Chiffre d’affaires annuel'
  const secondaryLabel =
    period === 'monthly' ? `Ventes ${previousYear}` : 'Moyenne annuelle'

  const totalCurrent = useMemo(
    () => series.reduce((sum, p) => sum + p.currentRevenue, 0),
    [series],
  )
  const totalPrevious = useMemo(
    () => series.reduce((sum, p) => sum + p.previousRevenue, 0),
    [series],
  )
  const deltaPct = useMemo(() => {
    if (totalPrevious === 0) return totalCurrent > 0 ? 100 : 0
    return ((totalCurrent - totalPrevious) / totalPrevious) * 100
  }, [totalCurrent, totalPrevious])

  const width = 820
  const height = 310
  const padLeft = 58
  const padRight = 22
  const padTop = 20
  const padBottom = 38
  const plotWidth = width - padLeft - padRight
  const plotHeight = height - padTop - padBottom
  const baselineY = padTop + plotHeight

  const maxValue = useMemo(() => {
    const peak = series.reduce(
      (max, p) => Math.max(max, p.currentRevenue, p.previousRevenue),
      0,
    )
    return peak > 0 ? Math.ceil(peak * 1.18) : 100000
  }, [series])

  const coords = useMemo(() => {
    const count = Math.max(1, series.length - 1)
    return series.map((point, index) => {
      const x = padLeft + (index / count) * plotWidth
      const yCurr = baselineY - (point.currentRevenue / maxValue) * plotHeight
      const yPrev = baselineY - (point.previousRevenue / maxValue) * plotHeight
      return { x, yCurr, yPrev, point }
    })
  }, [series, maxValue, plotWidth, plotHeight, baselineY])

  const currLinePath = useMemo(
    () => buildSmoothPath(coords.map((c) => ({ x: c.x, y: c.yCurr }))),
    [coords],
  )
  const currAreaPath = useMemo(
    () => buildAreaPath(coords.map((c) => ({ x: c.x, y: c.yCurr })), baselineY),
    [coords, baselineY],
  )
  const prevLinePath = useMemo(
    () => buildSmoothPath(coords.map((c) => ({ x: c.x, y: c.yPrev }))),
    [coords],
  )
  const prevAreaPath = useMemo(
    () => buildAreaPath(coords.map((c) => ({ x: c.x, y: c.yPrev })), baselineY),
    [coords, baselineY],
  )

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    value: Math.round(maxValue * ratio),
    y: baselineY - ratio * plotHeight,
  }))

  const activePoint = hoverIndex !== null ? coords[hoverIndex] : null

  return (
    <div className="rounded-2xl border border-accent/55 bg-card p-5 shadow-[0_2px_14px_rgba(85,18,31,0.05)] sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-serif text-xl text-wine sm:text-2xl">
              Performance des Ventes
            </h2>
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium',
                deltaPct >= 0
                  ? 'bg-accent/20 text-accent-foreground'
                  : 'bg-destructive/10 text-destructive',
              )}
            >
              {deltaPct >= 0 ? (
                <TrendingUp className="size-3.5" aria-hidden />
              ) : (
                <TrendingDown className="size-3.5" aria-hidden />
              )}
              {deltaPct >= 0 ? '+' : ''}
              {deltaPct.toFixed(1)} %
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {period === 'monthly'
              ? `Comparatif mensuel ${currentYear} vs ${previousYear} — total période : `
              : 'Évolution annuelle comparée à la moyenne — total : '}
            <span className="font-semibold text-foreground">{formatPrice(totalCurrent)}</span>
          </p>
        </div>

        <div
          role="group"
          aria-label="Période du graphique"
          className="inline-flex self-start rounded-lg border border-border bg-background p-1"
        >
          <button
            type="button"
            onClick={() => {
              setPeriod('monthly')
              setHoverIndex(null)
            }}
            className={cn(
              'rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm',
              period === 'monthly'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-foreground/75 hover:text-primary',
            )}
          >
            Mensuel
          </button>
          <button
            type="button"
            onClick={() => {
              setPeriod('annual')
              setHoverIndex(null)
            }}
            className={cn(
              'rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm',
              period === 'annual'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-foreground/75 hover:text-primary',
            )}
          >
            Annuel
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-foreground/80">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-primary" />
          {primaryLabel}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-accent" />
          {secondaryLabel}
        </span>
      </div>

      <div className="relative mt-4 w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto min-w-[600px] w-full select-none"
          role="img"
          aria-label="Courbe boursière des ventes mensuelles et annuelles"
        >
          <defs>
            <linearGradient id="kadoraWineGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6e1b2e" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#6e1b2e" stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id="kadoraGoldGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#bf9d5f" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#bf9d5f" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {yTicks.map((tick) => (
            <g key={tick.value}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={width - padRight}
                y2={tick.y}
                stroke="#e4d3b8"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
              <text
                x={padLeft - 10}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-muted-foreground text-[11px]"
              >
                {formatAxisCompact(tick.value)}
              </text>
            </g>
          ))}

          <path d={prevAreaPath} fill="url(#kadoraGoldGrad)" />
          <path d={currAreaPath} fill="url(#kadoraWineGrad)" />

          <path
            d={prevLinePath}
            fill="none"
            stroke="#bf9d5f"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d={currLinePath}
            fill="none"
            stroke="#6e1b2e"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {activePoint ? (
            <line
              x1={activePoint.x}
              y1={padTop}
              x2={activePoint.x}
              y2={baselineY}
              stroke="#b08c4c"
              strokeWidth="1.25"
              strokeDasharray="3 3"
            />
          ) : null}

          {coords.map((c, index) => {
            const isActive = hoverIndex === index
            return (
              <g key={c.point.label}>
                <circle
                  cx={c.x}
                  cy={c.yPrev}
                  r={isActive ? 5.5 : 3.2}
                  fill="#fdfaf3"
                  stroke="#bf9d5f"
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <circle
                  cx={c.x}
                  cy={c.yCurr}
                  r={isActive ? 6 : 3.8}
                  fill="#fdfaf3"
                  stroke="#6e1b2e"
                  strokeWidth={isActive ? 3 : 2.2}
                />
                <text
                  x={c.x}
                  y={height - 12}
                  textAnchor="middle"
                  className={cn(
                    'text-[11px]',
                    isActive ? 'fill-wine font-semibold' : 'fill-muted-foreground',
                  )}
                >
                  {c.point.label}
                </text>
                <rect
                  x={c.x - plotWidth / (coords.length * 2)}
                  y={padTop}
                  width={plotWidth / coords.length}
                  height={plotHeight + 20}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setHoverIndex(index)}
                  onMouseLeave={() => setHoverIndex(null)}
                  onClick={() => setHoverIndex(index)}
                />
              </g>
            )
          })}
        </svg>

        {activePoint ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/45 bg-background px-4 py-2.5 text-xs sm:text-sm">
            <span className="font-serif font-medium text-wine">
              Période : {activePoint.point.label}
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <span>
                <span className="text-muted-foreground">{primaryLabel} : </span>
                <strong className="text-primary">
                  {formatPrice(activePoint.point.currentRevenue)}
                </strong>
              </span>
              <span>
                <span className="text-muted-foreground">{secondaryLabel} : </span>
                <strong className="text-accent-foreground">
                  {formatPrice(activePoint.point.previousRevenue)}
                </strong>
              </span>
              <span className="text-muted-foreground">
                ({activePoint.point.orders} commande{activePoint.point.orders > 1 ? 's' : ''})
              </span>
            </div>
          </div>
        ) : (
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Survolez un point de la courbe pour inspecter le détail des ventes.
          </p>
        )}
      </div>
    </div>
  )
}
