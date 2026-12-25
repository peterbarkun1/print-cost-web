"use client"

import { ServiceErrorView } from "@/components/ServiceErrorView"

interface ErrorPageProps {
  reset: () => void
}

const ErrorPage = ({ reset }: ErrorPageProps) => {
  return <ServiceErrorView code="503" onRetry={reset} />
}

export default ErrorPage
