import AuthForm from '@/components/AuthForm'

export const metadata = { title: 'Forgot password' }

export default async function Page({ searchParams }: { searchParams: Promise<{ expired?: string }> }) {
  return <AuthForm mode="forgot" expired={(await searchParams).expired === '1'} />
}
