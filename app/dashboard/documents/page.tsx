"use client"

import { useState, useEffect } from "react"

export default function DocumentsPage() {
    const [file, setFile] = useState<File | null>(null)
    const [uploading, setUploading] = useState(false)
    const [documents, setDocuments] = useState<any[]>([])
    const [message, setMessage] = useState("")

    useEffect(() => {
        fetchDocuments()
    }, [])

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

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!file) return

        setUploading(true)
        setMessage("")

        try {
            const formData = new FormData()
            formData.append("file", file)

            const res = await fetch("/api/documents/upload", {
                method: "POST",
                body: formData
            })

            const data = await res.json()

            if (res.ok) {
                setMessage("Document uploaded successfully!")
                setFile(null)
                fetchDocuments()
            } else {
                setMessage(data.error || "Upload failed")
            }
        } catch (error) {
            setMessage("An error occurred during upload")
        } finally {
            setUploading(false)
        }
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Documents</h1>

            {/* Upload Section */}
            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <h2 className="text-xl font-semibold mb-4">Upload Document</h2>

                {message && (
                    <div className={`p-4 rounded mb-4 ${message.includes("success")
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleUpload} className="space-y-4">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                        <input
                            type="file"
                            accept=".pdf,.docx,.txt"
                            onChange={(e) => setFile(e.target.files?.[0] || null)}
                            className="hidden"
                            id="file-upload"
                        />
                        <label
                            htmlFor="file-upload"
                            className="cursor-pointer text-blue-600 hover:text-blue-700"
                        >
                            {file ? (
                                <div>
                                    <p className="text-lg font-medium">{file.name}</p>
                                    <p className="text-sm text-gray-500">
                                        {(file.size / 1024 / 1024).toFixed(2)} MB
                                    </p>
                                </div>
                            ) : (
                                <div>
                                    <p className="text-lg">Click to select file</p>
                                    <p className="text-sm text-gray-500 mt-2">
                                        Supported: PDF, DOCX, TXT (Max 10MB)
                                    </p>
                                </div>
                            )}
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={!file || uploading}
                        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-medium"
                    >
                        {uploading ? "Uploading..." : "Upload Document"}
                    </button>
                </form>
            </div>

            {/* Documents List */}
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-4">Your Documents</h2>

                {documents.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">
                        No documents uploaded yet
                    </p>
                ) : (
                    <div className="space-y-3">
                        {documents.map((doc) => (
                            <div
                                key={doc.id}
                                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                            >
                                <div className="flex items-center space-x-4">
                                    <div className="text-3xl">
                                        {doc.fileType.includes("pdf") ? "📕" :
                                            doc.fileType.includes("doc") ? "📘" : "📄"}
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-800">{doc.originalName}</p>
                                        <p className="text-sm text-gray-500">
                                            {new Date(doc.uploadedAt).toLocaleDateString()} •
                                            {(doc.fileSize / 1024).toFixed(0)} KB
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
