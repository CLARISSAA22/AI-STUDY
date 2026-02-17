"use client"

import { useState, useEffect } from "react"

export default function AdminPage() {
    const [users, setUsers] = useState<any[]>([])
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        fetchUsers()
    }, [])

    const fetchUsers = async () => {
        try {
            const res = await fetch("/api/admin/users")
            const data = await res.json()
            if (data.users) {
                setUsers(data.users)
            }
        } catch (error) {
            console.error("Error:", error)
        }
    }

    const handleApproval = async (userId: string, isApproved: boolean) => {
        setLoading(true)
        try {
            const res = await fetch("/api/admin/users", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId, isApproved })
            })

            if (res.ok) {
                fetchUsers()
            }
        } catch (error) {
            console.error("Error:", error)
        } finally {
            setLoading(false)
        }
    }

    const pendingUsers = users.filter(u => !u.isApproved && u.role !== "admin")
    const approvedUsers = users.filter(u => u.isApproved || u.role === "admin")

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Admin Panel</h1>

            {/* Pending Approvals */}
            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <h2 className="text-xl font-semibold mb-4">
                    Pending Approvals ({pendingUsers.length})
                </h2>

                {pendingUsers.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No pending approvals</p>
                ) : (
                    <div className="space-y-3">
                        {pendingUsers.map((user) => (
                            <div
                                key={user.id}
                                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                            >
                                <div>
                                    <p className="font-medium text-gray-800">{user.email}</p>
                                    <p className="text-sm text-gray-500">
                                        {user.name || "No name"} • Registered {new Date(user.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <div className="flex space-x-2">
                                    <button
                                        onClick={() => handleApproval(user.id, true)}
                                        disabled={loading}
                                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-300"
                                    >
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => handleApproval(user.id, false)}
                                        disabled={loading}
                                        className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:bg-gray-300"
                                    >
                                        Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* All Users */}
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-4">
                    All Users ({approvedUsers.length})
                </h2>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Email</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Name</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Role</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Status</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Joined</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {approvedUsers.map((user) => (
                                <tr key={user.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 text-sm text-gray-800">{user.email}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{user.name || "-"}</td>
                                    <td className="px-4 py-3 text-sm">
                                        <span className={`px-2 py-1 rounded text-xs ${user.role === "admin"
                                                ? "bg-yellow-100 text-yellow-800"
                                                : "bg-blue-100 text-blue-800"
                                            }`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-sm">
                                        <span className={`px-2 py-1 rounded text-xs ${user.isApproved
                                                ? "bg-green-100 text-green-800"
                                                : "bg-gray-100 text-gray-800"
                                            }`}>
                                            {user.isApproved ? "Approved" : "Pending"}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-gray-600">
                                        {new Date(user.createdAt).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
