"use client"

import { MoveLeft } from "lucide-react"
import Link from "next/link"
import { Suspense, type ReactNode } from "react"
import Loader from "../loading"
import { STC_MOTTO } from "@/lib/motto"

interface AuthLayoutProps {
  title: string
  subtitle?: string
  children: ReactNode
  onBack?: () => void
  showBackButton?: boolean
}

export default function AuthLayout({ title, subtitle, children, onBack, showBackButton = true }: AuthLayoutProps) {
  return (
    <div className="min-h-svh bg-gray-50 flex flex-col">
      {/* Back Button */}


      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-0 pb-12">
        {showBackButton && (
          <div className="p-6">
            <Link
              href="/"
              className="text-blue-600 dark:text-sky-300 underline underline-offset-4 hover:text-blue-600 transition-colors duration-200 flex items-center whitespace-nowrap"
            >            
                <MoveLeft className="mr-2 h-4 w-4" />
                Back to Home
            </Link>
          </div>
        )}
        <div className="w-full max-w-md space-y-8 bg-white rounded-lg shadow-sm border p-8">
          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
            {subtitle && <p className="text-gray-600">{subtitle}</p>}
          </div>

          {/* Form Content */}
          <Suspense fallback={<Loader />}>
            <div className="">{children}</div>
          </Suspense>
        </div>
        <p className="mt-6 text-center text-sm font-medium text-gray-500">{STC_MOTTO}</p>
      </div>
    </div>
  )
}
