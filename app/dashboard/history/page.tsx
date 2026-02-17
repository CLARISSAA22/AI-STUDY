"use client"

import { useState, useEffect } from "react"

export default function HistoryPage() {
    const [activeTab, setActiveTab] = useState<"notes" | "questions">("notes")
    const [notes, setNotes] = useState<any[]>([])
    const [questions, setQuestions] = useState<any[]>([])
    const [selectedItem, setSelectedItem] = useState<any>(null)

    useEffect(() => {
        fetchNotes()
        fetchQuestions()
    }, [])

    const fetchNotes = async () => {
        try {
            const res = await fetch("/api/notes/history")
            const data = await res.json()
            if (data.notes) {
                setNotes(data.notes)
            }
        } catch (error) {
            console.error("Error:", error)
        }
    }

    const fetchQuestions = async () => {
        try {
            const res = await fetch("/api/questions/history")
            const data = await res.json()
            if (data.history) {
                setQuestions(data.history)
            }
        } catch (error) {
            console.error("Error:", error)
        }
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">History</h1>

            {/* Tabs */}
            <div className="flex space-x-4 mb-6">
                <button
                    onClick={() => setActiveTab("notes")}
                    className={`px-6 py-2 rounded-lg font-medium ${activeTab === "notes"
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                        }`}
                >
                    Study Notes ({notes.length})
                </button>
                <button
                    onClick={() => setActiveTab("questions")}
                    className={`px-6 py-2 rounded-lg font-medium ${activeTab === "questions"
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                        }`}
                >
                    Q&A History ({questions.length})
                </button>
            </div>

            {/* Content */}
            {activeTab === "notes" ? (
                <div className="space-y-4">
                    {notes.length === 0 ? (
                        <div className="bg-white p-12 rounded-lg shadow-md text-center">
                            <p className="text-gray-500">No study notes yet</p>
                        </div>
                    ) : (
                        notes.map((note) => (
                            <div
                                key={note.id}
                                className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                                onClick={() => setSelectedItem(note)}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-lg font-semibold text-gray-800">
                                        {note.title}
                                    </h3>
                                    <span className="text-sm text-gray-500">
                                        {new Date(note.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <p className="text-gray-600 text-sm line-clamp-2">
                                    {note.summary}
                                </p>
                                <div className="mt-2">
                                    <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                                        {note.type === "youtube" ? "📺 YouTube" : "📄 Document"}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            ) : (
                <div className="space-y-4">
                    {questions.length === 0 ? (
                        <div className="bg-white p-12 rounded-lg shadow-md text-center">
                            <p className="text-gray-500">No questions asked yet</p>
                        </div>
                    ) : (
                        questions.map((q) => (
                            <div
                                key={q.id}
                                className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                                onClick={() => setSelectedItem(q)}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-lg font-semibold text-gray-800">
                                        {q.question}
                                    </h3>
                                    <span className="text-sm text-gray-500">
                                        {new Date(q.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <p className="text-gray-600 text-sm line-clamp-2">
                                    {q.answer}
                                </p>
                                {q.sources && q.sources.length > 0 && (
                                    <div className="mt-2 text-xs text-gray-500">
                                        📄 {q.sources.length} source(s)
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Detail Modal */}
            {selectedItem && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
                            <h2 className="text-2xl font-bold text-gray-800">
                                {selectedItem.title || selectedItem.question}
                            </h2>
                            <button
                                onClick={() => setSelectedItem(null)}
                                className="text-gray-500 hover:text-gray-700 text-2xl"
                            >
                                ×
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {selectedItem.summary && (
                                <div>
                                    <h3 className="text-lg font-semibold mb-2">Summary</h3>
                                    <p className="text-gray-700 whitespace-pre-wrap">{selectedItem.summary}</p>
                                </div>
                            )}

                            {selectedItem.detailedNotes && (
                                <div>
                                    <h3 className="text-lg font-semibold mb-2">Detailed Notes</h3>
                                    <p className="text-gray-700 whitespace-pre-wrap">{selectedItem.detailedNotes}</p>
                                </div>
                            )}

                            {selectedItem.keyConcepts && (
                                <div>
                                    <h3 className="text-lg font-semibold mb-2">Key Concepts</h3>
                                    <p className="text-gray-700 whitespace-pre-wrap">{selectedItem.keyConcepts}</p>
                                </div>
                            )}

                            {selectedItem.revisionNotes && (
                                <div>
                                    <h3 className="text-lg font-semibold mb-2">Revision Notes</h3>
                                    <p className="text-gray-700 whitespace-pre-wrap">{selectedItem.revisionNotes}</p>
                                </div>
                            )}

                            {selectedItem.answer && (
                                <div>
                                    <h3 className="text-lg font-semibold mb-2">Answer</h3>
                                    <p className="text-gray-700 whitespace-pre-wrap">{selectedItem.answer}</p>
                                </div>
                            )}

                            {selectedItem.sources && selectedItem.sources.length > 0 && (
                                <div>
                                    <h3 className="text-lg font-semibold mb-2">Sources</h3>
                                    <div className="space-y-3">
                                        {selectedItem.sources.map((source: any, idx: number) => (
                                            <div key={idx} className="border-l-4 border-blue-500 pl-4">
                                                <p className="font-medium">{source.documentName}</p>
                                                {source.snippets.map((snippet: string, sidx: number) => (
                                                    <p key={sidx} className="text-sm text-gray-600 italic mt-1">
                                                        "{snippet}"
                                                    </p>
                                                ))}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
