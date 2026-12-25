import type { RowDataPacket } from 'mysql2/promise'
import { NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import { query } from '@/lib/db'

export const dynamic = 'force-dynamic'

type MonthlyRow = RowDataPacket & {
  ym: string
  revenue: number | string
  orders_count: number | string
}

type YearlyRow = RowDataPacket & {
  yr: number | string
  revenue: number | string
  orders_count: number | string
}

type CountRow = RowDataPacket & {
  total_revenue: number | string | null
  total_orders: number | string
  pending_orders: number | string
  total_customers: number | string
  total_products: number | string
}

const MONTH_LABELS = [
  'Jan',
  'Fév',
  'Mar',
  'Avr',
  'Mai',
  'Juin',
  'Juil',
  'Août',
  'Sep',
  'Oct',
  'Nov',
  'Déc',
]

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    const currentYear = new Date().getFullYear()
    const previousYear = currentYear - 1

    const [monthlyRows, yearlyRows, summaryRows] = await Promise.all([
      query<MonthlyRow>(
        `SELECT DATE_FORMAT(created_at, '%Y-%m') AS ym,
                COALESCE(SUM(total_amount), 0) AS revenue,
                COUNT(*) AS orders_count
         FROM orders
         WHERE status <> 'cancelled'
           AND YEAR(created_at) IN (?, ?)
         GROUP BY DATE_FORMAT(created_at, '%Y-%m')
         ORDER BY ym ASC`,
        [previousYear, currentYear],
      ),
      query<YearlyRow>(
        `SELECT YEAR(created_at) AS yr,
                COALESCE(SUM(total_amount), 0) AS revenue,
                COUNT(*) AS orders_count
         FROM orders
         WHERE status <> 'cancelled'
         GROUP BY YEAR(created_at)
         ORDER BY yr ASC`,
      ),
      query<CountRow>(
        `SELECT
           (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE status <> 'cancelled') AS total_revenue,
           (SELECT COUNT(*) FROM orders) AS total_orders,
           (SELECT COUNT(*) FROM orders WHERE status IN ('pending', 'confirmed', 'delivering')) AS pending_orders,
           (SELECT COUNT(*) FROM customers) AS total_customers,
           (SELECT COUNT(*) FROM products) AS total_products`,
      ),
    ])

    const monthMap = new Map<string, { revenue: number; orders: number }>()
    for (const row of monthlyRows) {
      monthMap.set(String(row.ym), {
        revenue: Number(row.revenue),
        orders: Number(row.orders_count),
      })
    }

    const monthlySeries = MONTH_LABELS.map((label, index) => {
      const m = String(index + 1).padStart(2, '0')
      const curr = monthMap.get(`${currentYear}-${m}`) ?? { revenue: 0, orders: 0 }
      const prev = monthMap.get(`${previousYear}-${m}`) ?? { revenue: 0, orders: 0 }
      return {
        label,
        currentRevenue: curr.revenue,
        previousRevenue: prev.revenue,
        orders: curr.orders,
      }
    })

    const yearMap = new Map<number, { revenue: number; orders: number }>()
    for (const row of yearlyRows) {
      yearMap.set(Number(row.yr), {
        revenue: Number(row.revenue),
        orders: Number(row.orders_count),
      })
    }

    const years = [currentYear - 4, currentYear - 3, currentYear - 2, previousYear, currentYear]
    const totalOrdersAll = years.reduce(
      (sum, y) => sum + (yearMap.get(y)?.revenue ?? 0),
      0,
    )
    const avgYearly = Math.round(totalOrdersAll / Math.max(1, yearlyRows.length || 1))

    const annualSeries = years.map((yr) => {
      const entry = yearMap.get(yr) ?? { revenue: 0, orders: 0 }
      return {
        label: String(yr),
        currentRevenue: entry.revenue,
        previousRevenue: avgYearly,
        orders: entry.orders,
      }
    })

    const summary = summaryRows[0] ?? {
      total_revenue: 0,
      total_orders: 0,
      pending_orders: 0,
      total_customers: 0,
      total_products: 0,
    }

    return NextResponse.json({
      kpis: {
        totalRevenue: Number(summary.total_revenue ?? 0),
        totalOrders: Number(summary.total_orders ?? 0),
        pendingOrders: Number(summary.pending_orders ?? 0),
        totalCustomers: Number(summary.total_customers ?? 0),
        totalProducts: Number(summary.total_products ?? 0),
      },
      currentYear,
      previousYear,
      monthlySeries,
      annualSeries,
    })
  } catch (error) {
    console.error('GET /api/admin/overview error:', error)
    return NextResponse.json(
      { error: 'Impossible de charger les statistiques.' },
      { status: 500 },
    )
  }
}
