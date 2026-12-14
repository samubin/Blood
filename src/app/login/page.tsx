import AuthForm from '@/components/AuthForm'

export const metadata = { title: 'Donor login' }

export default async function Page({ searchParams }: { searchParams: Promise<{ expired?: string }> }) {
  return <AuthForm mode="login" expired={(await searchParams).expired === '1'} />
}
