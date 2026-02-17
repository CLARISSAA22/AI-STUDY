"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"

export default function AskPage() {
    const searchParams = useSearchParams()
    const workspaceId = searchParams.get("workspace")

    const [question, setQuestion] = useState("")
    const [answer, setAnswer] = useState<any>(null)
    const [loading, setLoading] = useState(false)
    const [documents, setDocuments] = useState<any[]>([])
    const [selectedDoc, setSelectedDoc] = useState("")
    const [workspaces, setWorkspaces] = useState<any[]>([])
    const [selectedWorkspace, setSelectedWorkspace] = useState(workspaceId || "")
    const [useWebSearch, setUseWebSearch] = useState(false)

    useEffect(() => {
        fetchDocuments()
        fetchWorkspaces()
    }, [])

    const fetchDocuments = async () => {
        try {
            const res = await fetch("/api/documents/upload")
            const data = await res.json()
            if (data.documents) {
                setDocuments(data.documents)
            }
        } catch (error) {
            console.error("Error:", error)
        }
    }

    const fetchWorkspaces = async () => {
        try {
            const res = await fetch("/api/workspaces")
            const data = await res.json()
            if (data.workspaces) {
                setWorkspaces(data.workspaces)
            }
        } catch (error) {
            console.error("Error:", error)
        }
    }

    const handleAsk = async () => {
        if (!question.trim()) return
        if (!selectedDoc && !selectedWorkspace) {
            alert("Please select a document or workspace")
            return
        }

        setLoading(true)
        setAnswer(null)

        try {
            const res = await fetch("/api/questions/ask", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    question,
                    documentId: selectedDoc || undefined,
                    workspaceId: selectedWorkspace || undefined,
                    useWebSearch
                })
            })

            const data = await res.json()

            if (res.ok) {
                setAnswer(data)
            } else {
                alert(data.error || "Failed to get answer")
            }
        } catch (error) {
            alert("An error occurred")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Ask Questions</h1>

            {/* Selection */}
            <div className="bg-white p-6 rounded-lg shadow-md mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Select Workspace
                        </label>
                        <select
                            value={selectedWorkspace}
                            onChange={(e) => {
                                setSelectedWorkspace(e.target.value)
                                setSelectedDoc("")
                            }}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">-- Select Workspace --</option>
                            {workspaces.map((ws) => (
                                <option key={ws.id} value={ws.id}>
                                    {ws.name} ({ws.documentCount} docs)
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Or Select Single Document
                        </label>
                        <select
                            value={selectedDoc}
                            onChange={(e) => {
                                setSelectedDoc(e.target.value)
                                setSelectedWorkspace("")
                            }}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">-- Select Document --</option>
                            {documents.map((doc) => (
                                <option key={doc.id} value={doc.id}>
                                    {doc.originalName}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Your Question
                    </label>
                    <textarea
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        rows={4}
                        placeholder="What would you like to know about your documents?"
                    />
                </div>

                <div className="flex items-center space-x-2 mb-4">
                    <input
                        type="checkbox"
                        id="webSearch"
                        checked={useWebSearch}
                        onChange={(e) => setUseWebSearch(e.target.checked)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300"
                    />
                    <label htmlFor="webSearch" className="text-sm font-medium text-gray-700 flex items-center">
                        Enable Deep Web Search
                        <span className="ml-2 text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                            Powered by Firecrawl
                        </span>
                    </label>
                </div>

                <button
                    onClick={handleAsk}
                    disabled={loading || !question.trim()}
                    className="mt-4 w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 font-medium"
                >
                    {loading ? "Thinking..." : "Ask Question"}
                </button>
            </div>

            {/* Answer */}
            {answer && (
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Answer</h2>
                        <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                            {answer.answer}
                        </p>
                    </div>

                    {answer.sources && answer.sources.length > 0 && (
                        <div className="bg-white p-6 rounded-lg shadow-md">
                            <h2 className="text-xl font-semibold text-gray-800 mb-4">Sources</h2>
                            <div className="space-y-4">
                                {answer.sources.map((source: any, idx: number) => (
                                    <div key={idx} className="border-l-4 border-blue-500 pl-4">
                                        <p className="font-medium text-gray-800 mb-2">
                                            📄 {source.documentName}
                                        </p>
                                        <div className="space-y-2">
                                            {source.snippets.map((snippet: string, sidx: number) => (
                                                <p key={sidx} className="text-sm text-gray-600 italic">
                                                    "{snippet}"
                                                </p>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
