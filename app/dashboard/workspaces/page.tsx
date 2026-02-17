"use client"

import { useState, useEffect } from "react"

export default function WorkspacesPage() {
    const [workspaces, setWorkspaces] = useState<any[]>([])
    const [documents, setDocuments] = useState<any[]>([])
    const [showModal, setShowModal] = useState(false)
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        selectedDocs: [] as string[]
    })
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        fetchWorkspaces()
        fetchDocuments()
    }, [])

    const fetchWorkspaces = async () => {
        try {
            const res = await fetch("/api/workspaces")
            const data = await res.json()
            if (data.workspaces) {
                setWorkspaces(data.workspaces)
            }
        } catch (error) {
            console.error("Error fetching workspaces:", error)
        }
    }

    const fetchDocuments = async () => {
        try {
            const res = await fetch("/api/documents/upload")
            const data = await res.json()
            if (data.documents) {
                setDocuments(data.documents)
            }
        } catch (error) {
            console.error("Error fetching documents:", error)
        }
    }

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            const res = await fetch("/api/workspaces", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: formData.name,
                    description: formData.description,
                    documentIds: formData.selectedDocs
                })
            })

            if (res.ok) {
                setShowModal(false)
                setFormData({ name: "", description: "", selectedDocs: [] })
                fetchWorkspaces()
            }
        } catch (error) {
            console.error("Error creating workspace:", error)
        } finally {
            setLoading(false)
        }
    }

    const toggleDocument = (docId: string) => {
        setFormData(prev => ({
            ...prev,
            selectedDocs: prev.selectedDocs.includes(docId)
                ? prev.selectedDocs.filter(id => id !== docId)
                : [...prev.selectedDocs, docId]
        }))
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Workspaces</h1>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 font-medium"
                >
                    + Create Workspace
                </button>
            </div>

            {/* Workspaces Grid */}
            {workspaces.length === 0 ? (
                <div className="bg-white p-12 rounded-lg shadow-md text-center">
                    <p className="text-gray-500 text-lg">No workspaces yet</p>
                    <p className="text-gray-400 mt-2">Create a workspace to organize your documents</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {workspaces.map((workspace) => (
                        <div key={workspace.id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                            <h3 className="text-xl font-semibold text-gray-800 mb-2">
                                {workspace.name}
                            </h3>
                            {workspace.description && (
                                <p className="text-gray-600 text-sm mb-4">{workspace.description}</p>
                            )}
                            <div className="flex items-center justify-between text-sm text-gray-500">
                                <span>📄 {workspace.documentCount} documents</span>
                                <span>{new Date(workspace.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="mt-4 pt-4 border-t border-gray-200">
                                <a
                                    href={`/dashboard/ask?workspace=${workspace.id}`}
                                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                                >
                                    Ask Questions →
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <h2 className="text-2xl font-bold mb-6">Create Workspace</h2>

                        <form onSubmit={handleCreate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Workspace Name *
                                </label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    placeholder="My Research Papers"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Description
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    rows={3}
                                    placeholder="Optional description"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Select Documents
                                </label>
                                <div className="border border-gray-300 rounded-lg p-4 max-h-60 overflow-y-auto">
                                    {documents.length === 0 ? (
                                        <p className="text-gray-500 text-sm">No documents available</p>
                                    ) : (
                                        <div className="space-y-2">
                                            {documents.map((doc) => (
                                                <label key={doc.id} className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 p-2 rounded">
                                                    <input
                                                        type="checkbox"
                                                        checked={formData.selectedDocs.includes(doc.id)}
                                                        onChange={() => toggleDocument(doc.id)}
                                                        className="w-4 h-4 text-blue-600"
                                                    />
                                                    <span className="text-sm text-gray-700">{doc.originalName}</span>
                                                </label>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex space-x-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300"
                                >
                                    {loading ? "Creating..." : "Create"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
