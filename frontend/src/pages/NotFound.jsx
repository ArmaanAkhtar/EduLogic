import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function NotFound() {
  usePageTitle('Page not found')
  return (
    <>
      <PageHeader title="Page not found">There is no EduLogic page at this address.</PageHeader>
      <Link to="/" className="button button-primary">
        Go to the home page
      </Link>
    </>
  )
}
