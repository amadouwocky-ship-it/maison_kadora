import type { Metadata } from 'next'
import { AdminDashboard } from '@/components/admin/admin-dashboard'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Administration',
  description: 'Gestion Maison Kadora : ventes, commandes, produits, catégories et clients.',
}

export default function AdminPage() {
  return <AdminDashboard />
}
