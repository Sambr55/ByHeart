import { Today } from '@/components/today/Today'

export const metadata = { title: 'Today — DUB' }

/* The dashboard trial (components/today/Today.tsx). Reachable directly; the tab for it is behind ?today=on. */
export default function TodayPage() {
  return <Today />
}
