import type { RowDataPacket } from 'mysql2/promise'
import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import { query } from '@/lib/db'

export const dynamic = 'force-dynamic'

type JournalRow = RowDataPacket & {
  id: number
  title: string
  category: string
  content: string
  entry_date: string | Date
  created_at: string
}

function formatDateInput(value: string | Date): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return String(value).slice(0, 10)
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    const rows = await query<JournalRow>(
      `SELECT id, title, category, content, entry_date, created_at
       FROM admin_journals
       ORDER BY entry_date DESC, created_at DESC`,
    )
    return NextResponse.json({
      journals: rows.map((r) => ({
        id: Number(r.id),
        title: r.title,
        category: r.category,
        content: r.content,
        entryDate: formatDateInput(r.entry_date),
        createdAt: r.created_at,
      })),
    })
  } catch (error) {
    console.error('GET /api/admin/journals error:', error)
    return NextResponse.json({ error: 'Erreur lors du chargement du journal.' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    const body = (await request.json()) as {
      title?: string
      category?: string
      content?: string
      entryDate?: string
    }

    const title = body.title?.trim() || ''
    const category = body.category?.trim() || 'Général'
    const content = body.content?.trim() || ''
    const entryDate = body.entryDate?.trim() || new Date().toISOString().slice(0, 10)

    if (!title || !content) {
      return NextResponse.json(
        { error: 'Le titre et le contenu sont obligatoires.' },
        { status: 400 },
      )
    }

    await query(
      `INSERT INTO admin_journals (title, category, content, entry_date)
       VALUES (?, ?, ?, ?)`,
      [title, category, content, entryDate],
    )

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('POST /api/admin/journals error:', error)
    return NextResponse.json({ error: 'Impossible d’enregistrer la note.' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    const body = (await request.json()) as {
      id?: number
      title?: string
      category?: string
      content?: string
      entryDate?: string
    }

    const id = Number(body.id)
    const title = body.title?.trim() || ''
    const category = body.category?.trim() || 'Général'
    const content = body.content?.trim() || ''
    const entryDate = body.entryDate?.trim() || new Date().toISOString().slice(0, 10)

    if (!id || !title || !content) {
      return NextResponse.json(
        { error: 'Identifiant, titre et contenu requis.' },
        { status: 400 },
      )
    }

    await query(
      `UPDATE admin_journals
       SET title = ?, category = ?, content = ?, entry_date = ?
       WHERE id = ?`,
      [title, category, content, entryDate, id],
    )

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('PATCH /api/admin/journals error:', error)
    return NextResponse.json({ error: 'Impossible de modifier la note.' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    const { searchParams } = new URL(request.url)
    const id = Number(searchParams.get('id'))
    if (!id) {
      return NextResponse.json({ error: 'Identifiant manquant.' }, { status: 400 })
    }

    await query('DELETE FROM admin_journals WHERE id = ?', [id])
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('DELETE /api/admin/journals error:', error)
    return NextResponse.json({ error: 'Impossible de supprimer la note.' }, { status: 500 })
  }
}
