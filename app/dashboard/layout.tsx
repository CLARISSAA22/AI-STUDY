"use client"

import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useEffect } from "react"

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const { data: session, status } = useSession()
    const router = useRouter()

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login")
        }
    }, [status, router])

    if (status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-xl">Loading...</div>
            </div>
        )
    }

    if (!session) {
        return null
    }

    if (!session.user.isApproved && session.user.role !== "admin") {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="bg-white p-8 rounded-lg shadow-lg max-w-md text-center">
                    <h2 className="text-2xl font-bold mb-4 text-gray-800">Pending Approval</h2>
                    <p className="text-gray-600 mb-6">
                        Your account is awaiting admin approval. Please check back later.
                    </p>
                    <button
                        onClick={() => signOut({ callbackUrl: "/login" })}
                        className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700"
                    >
                        Logout
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Sidebar */}
            <div className="fixed inset-y-0 left-0 w-64 bg-gradient-to-b from-blue-600 to-indigo-700 text-white">
                <div className="p-6">
                    <h1 className="text-2xl font-bold">AI Study Notes</h1>
                    <p className="text-sm text-blue-100 mt-1">{session.user.email}</p>
                    {session.user.role === "admin" && (
                        <span className="inline-block mt-2 px-2 py-1 bg-yellow-500 text-xs rounded">
                            Admin
                        </span>
                    )}
                </div>

                <nav className="mt-6">
                    <Link
                        href="/dashboard"
                        className="block px-6 py-3 hover:bg-blue-700 transition-colors"
                    >
                        📊 Dashboard
                    </Link>
                    <Link
                        href="/dashboard/ai-notes"
                        className="block px-6 py-3 hover:bg-blue-700 transition-colors"
                    >
                        📝 AI Study Notes
                    </Link>
                    <Link
                        href="/dashboard/documents"
                        className="block px-6 py-3 hover:bg-blue-700 transition-colors"
                    >
                        📄 Documents
                    </Link>
                    <Link
                        href="/dashboard/workspaces"
                        className="block px-6 py-3 hover:bg-blue-700 transition-colors"
                    >
                        🗂️ Workspaces
                    </Link>
                    <Link
                        href="/dashboard/ask"
                        className="block px-6 py-3 hover:bg-blue-700 transition-colors"
                    >
                        ❓ Ask Questions
                    </Link>
                    <Link
                        href="/dashboard/history"
                        className="block px-6 py-3 hover:bg-blue-700 transition-colors"
                    >
                        📚 History
                    </Link>
                    {session.user.role === "admin" && (
                        <Link
                            href="/dashboard/admin"
                            className="block px-6 py-3 hover:bg-blue-700 transition-colors border-t border-blue-500 mt-4"
                        >
                            ⚙️ Admin Panel
                        </Link>
                    )}
                </nav>

                <div className="absolute bottom-0 left-0 right-0 p-6">
                    <button
                        onClick={() => signOut({ callbackUrl: "/login" })}
                        className="w-full bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition-colors"
                    >
                        Logout
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="ml-64 p-8">
                {children}
            </div>
        </div>
    )
}
