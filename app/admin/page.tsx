import type { Metadata } from 'next'
import { AdminDashboard } from '@/components/admin/admin-dashboard'
import { AdminLock } from '@/components/admin/admin-lock'
import { isAdminAuthenticated } from '@/lib/admin-auth'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Administration',
  description: 'Gestion Maison Kadora : ventes, commandes, produits, catégories et clients.',
}

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated()
  if (!authenticated) {
    return <AdminLock />
  }
  return <AdminDashboard />
}
