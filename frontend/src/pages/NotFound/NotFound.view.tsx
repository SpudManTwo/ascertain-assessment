import { Link } from 'react-router-dom'

export default function NotFoundView() {
  return (
    <div className="card mx-auto max-w-md py-12 text-center">
      <p className="text-5xl font-bold text-blue-600">404</p>
      <h1 className="mt-2 text-xl font-semibold">Page not found</h1>
      <p className="mt-1 text-sm text-slate-500">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-primary mt-6">
        Back to dashboard
      </Link>
    </div>
  )
}
