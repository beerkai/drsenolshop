// GET /api/admin/reports/monthly?year=&month=&brand=&format=csv
import { NextResponse } from 'next/server'
import { getCurrentAdmin } from '@/lib/admin-auth'
import { parseAdminBrandFilter } from '@/lib/admin-data'
import { parseMonthYearParams } from '@/lib/datetime'
import { getMonthlyReport, monthlyReportToCsv } from '@/lib/monthly-report'

export async function GET(request: Request) {
  const admin = await getCurrentAdmin()
  if (!admin) {
    return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })
  }

  const url = new URL(request.url)
  const { year, month } = parseMonthYearParams(url.searchParams.get('year') ?? undefined, url.searchParams.get('month') ?? undefined)
  const brand = parseAdminBrandFilter(url.searchParams.get('brand') ?? undefined)
  const format = url.searchParams.get('format')?.toLowerCase()

  const report = await getMonthlyReport({ year, month, brand })

  if (format === 'csv') {
    const csv = monthlyReportToCsv(report)
    const filename = `rapor-${year}-${String(month).padStart(2, '0')}.csv`
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    })
  }

  return NextResponse.json({ ok: true, report })
}