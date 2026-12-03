import ErrorBannerView from './ErrorBanner.view'

export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <ErrorBannerView message={message} onRetry={onRetry} />
}
