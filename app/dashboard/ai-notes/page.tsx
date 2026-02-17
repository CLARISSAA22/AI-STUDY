"use client"

import { useState, useEffect } from "react"

export default function AINotesPage() {
    const [activeTab, setActiveTab] = useState<"youtube" | "document">("youtube")
    const [videoUrl, setVideoUrl] = useState("")
    const [documents, setDocuments] = useState<any[]>([])
    const [selectedDoc, setSelectedDoc] = useState("")
    const [loading, setLoading] = useState(false)
    const [notes, setNotes] = useState<any>(null)
    const [error, setError] = useState("")

    // Quiz State
    const [quiz, setQuiz] = useState<any[] | null>(null)
    const [quizLoading, setQuizLoading] = useState(false)
    const [userAnswers, setUserAnswers] = useState<number[]>([])
    const [showResults, setShowResults] = useState(false)

    // Flashcard State
    const [flashcards, setFlashcards] = useState<any[] | null>(null)
    const [fcLoading, setFcLoading] = useState(false)
    const [currentFcIndex, setCurrentFcIndex] = useState(0)
    const [isFlipped, setIsFlipped] = useState(false)

    // Audio State
    const [speakingSection, setSpeakingSection] = useState<string | null>(null)

    useEffect(() => {
        fetchDocuments()
        // Cleanup speech on unmount
        return () => {
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel()
            }
        }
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

    const handleGenerate = async () => {
        if (activeTab === "youtube" && !videoUrl.trim()) {
            setError("Please enter a YouTube URL")
            return
        }

        if (activeTab === "document" && !selectedDoc) {
            setError("Please select a document")
            return
        }

        setLoading(true)
        setError("")
        setNotes(null)
        setQuiz(null)
        setFlashcards(null)
        setSpeakingSection(null)
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel()
        }

        try {
            const payload = activeTab === "youtube"
                ? { videoUrl }
                : { documentId: selectedDoc }

            const res = await fetch("/api/notes/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            })

            const data = await res.json()

            if (res.ok) {
                setNotes(data.note)
                if (activeTab === "youtube") setVideoUrl("")
            } else {
                setError(data.error || "Failed to generate notes")
            }
        } catch (err) {
            setError("An error occurred")
        } finally {
            setLoading(false)
        }
    }

    const handleGenerateQuiz = async () => {
        if (!notes) return

        setQuizLoading(true)
        setQuiz(null)
        setUserAnswers([])
        setShowResults(false)
        setFlashcards(null) // Close flashcards if open

        try {
            const content = `Summary: ${notes.summary}\n\nNotes: ${notes.detailedNotes}`

            const res = await fetch("/api/quiz/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    content,
                    title: activeTab === "youtube" ? "Video Quiz" : "Document Quiz"
                })
            })

            const data = await res.json()
            if (res.ok && data.quiz) {
                setQuiz(data.quiz)
                setUserAnswers(new Array(data.quiz.length).fill(-1))
            } else {
                setError("Failed to generate quiz")
            }
        } catch (error) {
            console.error("Quiz error:", error)
            setError("An error occurred while generating the quiz")
        } finally {
            setQuizLoading(false)
        }
    }

    const handleGenerateFlashcards = async () => {
        if (!notes) return
        setFcLoading(true)
        setFlashcards(null)
        setCurrentFcIndex(0)
        setIsFlipped(false)
        setQuiz(null) // Close quiz if open

        try {
            const content = `Summary: ${notes.summary}\n\nKey Concepts: ${notes.keyConcepts}`
            const res = await fetch("/api/flashcards/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content })
            })
            const data = await res.json()
            if (res.ok && data.flashcards) {
                setFlashcards(data.flashcards)
            } else {
                alert("Failed to generate flashcards")
            }
        } catch (error) {
            console.error("Flashcard error:", error)
            alert("Error generating flashcards")
        } finally {
            setFcLoading(false)
        }
    }

    const nextCard = () => {
        if (!flashcards) return
        setIsFlipped(false)
        setCurrentFcIndex((prev) => (prev + 1) % flashcards.length)
    }

    const prevCard = () => {
        if (!flashcards) return
        setIsFlipped(false)
        setCurrentFcIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length)
    }

    const handleAnswerSelect = (questionIndex: number, optionIndex: number) => {
        if (showResults) return
        const newAnswers = [...userAnswers]
        newAnswers[questionIndex] = optionIndex
        setUserAnswers(newAnswers)
    }

    const calculateScore = () => {
        if (!quiz) return 0
        return userAnswers.reduce((score, answer, index) => {
            return answer === quiz[index].correctAnswer ? score + 1 : score
        }, 0)
    }

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text)
        alert("Copied to clipboard!")
    }

    const handleSpeak = (text: string, section: string) => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel() // Stop any current speech

            const utterance = new SpeechSynthesisUtterance(text)
            utterance.onend = () => setSpeakingSection(null)
            utterance.onerror = (e) => {
                console.error("Speech synthesis error", e)
                setSpeakingSection(null)
            }

            setSpeakingSection(section)
            window.speechSynthesis.speak(utterance)
        } else {
            alert("Text-to-speech is not supported in this browser.")
        }
    }

    const handleStopSpeak = () => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel()
            setSpeakingSection(null)
        }
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">AI Study Notes</h1>

            {/* Tab Switcher */}
            <div className="flex space-x-4 mb-6">
                <button
                    onClick={() => { setActiveTab("youtube"); setQuiz(null); setNotes(null); setFlashcards(null); setSpeakingSection(null); }}
                    className={`px-6 py-2 rounded-lg font-medium transition-colors ${activeTab === "youtube"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                        }`}
                >
                    YouTube Video
                </button>
                <button
                    onClick={() => { setActiveTab("document"); setQuiz(null); setNotes(null); setFlashcards(null); setSpeakingSection(null); }}
                    className={`px-6 py-2 rounded-lg font-medium transition-colors ${activeTab === "document"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                        }`}
                >
                    Document
                </button>
            </div>

            {/* Input Section */}
            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                {error && (
                    <div className="bg-red-100 text-red-700 p-4 rounded mb-4">
                        {error}
                    </div>
                )}

                {activeTab === "youtube" ? (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            YouTube Video URL
                        </label>
                        <div className="flex space-x-4">
                            <input
                                type="url"
                                value={videoUrl}
                                onChange={(e) => setVideoUrl(e.target.value)}
                                placeholder="https://www.youtube.com/watch?v=..."
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                            <button
                                onClick={handleGenerate}
                                disabled={loading}
                                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 font-medium"
                            >
                                {loading ? "Generating..." : "Generate Notes"}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Select Document
                        </label>
                        <div className="flex space-x-4">
                            <select
                                value={selectedDoc}
                                onChange={(e) => setSelectedDoc(e.target.value)}
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">-- Select a document --</option>
                                {documents.map((doc) => (
                                    <option key={doc.id} value={doc.id}>
                                        {doc.originalName}
                                    </option>
                                ))}
                            </select>
                            <button
                                onClick={handleGenerate}
                                disabled={loading || !selectedDoc}
                                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 font-medium"
                            >
                                {loading ? "Generating..." : "Generate Notes"}
                            </button>
                        </div>
                        {documents.length === 0 && (
                            <p className="text-sm text-gray-500 mt-2">
                                No documents found. Please upload documents first.
                            </p>
                        )}
                    </div>
                )}
            </div>

            {/* Notes & Interactive Area */}
            {notes && (
                <div className="space-y-6">
                    {/* Action Bar */}
                    <div className="flex justify-between items-center bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                        <span className="text-indigo-800 font-medium">✨ Notes Generated!</span>
                        <div className="space-x-4 flex">
                            <button
                                onClick={handleGenerateQuiz}
                                disabled={quizLoading}
                                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors font-medium shadow-sm flex items-center"
                            >
                                {quizLoading ? "Generating..." : "📝 Quiz"}
                            </button>
                            <button
                                onClick={handleGenerateFlashcards}
                                disabled={fcLoading}
                                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 disabled:bg-purple-300 transition-colors font-medium shadow-sm flex items-center"
                            >
                                {fcLoading ? "Generating..." : "🎴 Flashcards"}
                            </button>
                        </div>
                    </div>

                    {/* Quiz Section */}
                    {quiz && (
                        <div className="bg-white p-6 rounded-lg shadow-md border-2 border-indigo-100">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold text-gray-800">Knowledge Check</h2>
                                {showResults && (
                                    <div className="text-xl font-bold text-indigo-600 bg-indigo-50 px-4 py-2 rounded-lg">
                                        Score: {calculateScore()} / {quiz.length}
                                    </div>
                                )}
                            </div>

                            <div className="space-y-8">
                                {quiz.map((q, qIndex) => (
                                    <div key={qIndex} className="bg-gray-50 p-6 rounded-lg border border-gray-100">
                                        <p className="font-semibold text-lg mb-4 text-gray-800">{qIndex + 1}. {q.question}</p>
                                        <div className="space-y-3">
                                            {q.options.map((option: string, oIndex: number) => {
                                                const isSelected = userAnswers[qIndex] === oIndex
                                                const isCorrect = q.correctAnswer === oIndex

                                                let buttonStyle = "bg-white border-gray-300 hover:bg-gray-100 text-gray-700"
                                                if (showResults) {
                                                    if (isCorrect) buttonStyle = "bg-green-100 border-green-500 text-green-700 font-medium"
                                                    else if (isSelected && !isCorrect) buttonStyle = "bg-red-100 border-red-500 text-red-700"
                                                    else if (!isSelected) buttonStyle = "bg-gray-50 border-gray-200 text-gray-400"
                                                } else if (isSelected) {
                                                    buttonStyle = "bg-indigo-100 border-indigo-500 text-indigo-700 font-medium"
                                                }

                                                return (
                                                    <button
                                                        key={oIndex}
                                                        onClick={() => handleAnswerSelect(qIndex, oIndex)}
                                                        disabled={showResults}
                                                        className={`w-full text-left p-3 rounded-lg border transition-all ${buttonStyle}`}
                                                    >
                                                        {option}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                        {showResults && (
                                            <div className="mt-4 text-sm text-gray-700 bg-blue-50 p-4 rounded-lg border border-blue-100">
                                                <strong className="text-blue-800">Explanation:</strong> {q.explanation}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {!showResults && (
                                <button
                                    onClick={() => setShowResults(true)}
                                    disabled={userAnswers.includes(-1)}
                                    className="mt-8 w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-300 font-bold text-lg shadow-md transition-all"
                                >
                                    Submit Quiz
                                </button>
                            )}

                            {showResults && (
                                <button
                                    onClick={() => {
                                        setQuiz(null)
                                        setUserAnswers([])
                                        setShowResults(false)
                                    }}
                                    className="mt-8 w-full bg-gray-600 text-white py-3 rounded-lg hover:bg-gray-700 font-medium transition-all"
                                >
                                    Close Quiz
                                </button>
                            )}
                        </div>
                    )}

                    {/* Flashcards Section */}
                    {flashcards && (
                        <div className="bg-white p-6 rounded-lg shadow-md border-2 border-purple-100">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold text-gray-800">Flashcards</h2>
                                <span className="text-gray-500 font-medium">
                                    Card {currentFcIndex + 1} of {flashcards.length}
                                </span>
                            </div>

                            <div className="flex flex-col items-center">
                                <div
                                    onClick={() => setIsFlipped(!isFlipped)}
                                    className="relative w-full max-w-2xl h-64 cursor-pointer perspective-1000 group"
                                >
                                    <div className={`relative w-full h-full duration-500 preserve-3d transition-all transform ${isFlipped ? "rotate-y-180" : ""
                                        } shadow-xl rounded-xl`}
                                        style={{ transformStyle: 'preserve-3d', transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
                                    >
                                        {/* Front */}
                                        <div className="absolute w-full h-full backface-hidden bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl p-8 flex flex-col justify-center items-center text-center text-white"
                                            style={{ backfaceVisibility: 'hidden' }}
                                        >
                                            <span className="text-sm uppercase tracking-wider font-semibold opacity-70 mb-4">Question</span>
                                            <p className="text-2xl font-bold">{flashcards[currentFcIndex].front}</p>
                                            <p className="absolute bottom-4 text-sm opacity-50">Click to flip</p>
                                        </div>

                                        {/* Back */}
                                        <div className="absolute w-full h-full backface-hidden bg-white border-2 border-indigo-100 rounded-xl p-8 flex flex-col justify-center items-center text-center rotate-y-180"
                                            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                                        >
                                            <span className="text-sm uppercase tracking-wider font-semibold text-gray-400 mb-4">Answer</span>
                                            <p className="text-xl text-gray-800 font-medium">{flashcards[currentFcIndex].back}</p>
                                            <p className="absolute bottom-4 text-sm text-gray-400">Click to flip back</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Controls */}
                                <div className="flex space-x-6 mt-8">
                                    <button
                                        onClick={prevCard}
                                        className="px-6 py-2 bg-gray-200 rounded-full hover:bg-gray-300 font-medium transition-colors"
                                    >
                                        ← Previous
                                    </button>
                                    <button
                                        onClick={nextCard}
                                        className="px-6 py-2 bg-gray-200 rounded-full hover:bg-gray-300 font-medium transition-colors"
                                    >
                                        Next →
                                    </button>
                                </div>

                                <button
                                    onClick={() => setFlashcards(null)}
                                    className="mt-6 text-gray-500 hover:text-gray-700 underline text-sm"
                                >
                                    Close Flashcards
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-bold text-gray-800">Summary</h2>
                            <div className="flex space-x-3">
                                <button
                                    onClick={() => speakingSection === 'summary' ? handleStopSpeak() : handleSpeak(notes.summary, 'summary')}
                                    className={`text-sm font-medium flex items-center ${speakingSection === 'summary' ? 'text-red-600' : 'text-indigo-600 hover:text-indigo-800'}`}
                                >
                                    {speakingSection === 'summary' ? '⏹️ Stop' : '🔊 Listen'}
                                </button>
                                <button
                                    onClick={() => copyToClipboard(notes.summary)}
                                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                                >
                                    📋 Copy
                                </button>
                            </div>
                        </div>
                        <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{notes.summary}</p>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-bold text-gray-800">Detailed Notes</h2>
                            <div className="flex space-x-3">
                                <button
                                    onClick={() => speakingSection === 'detailed' ? handleStopSpeak() : handleSpeak(notes.detailedNotes, 'detailed')}
                                    className={`text-sm font-medium flex items-center ${speakingSection === 'detailed' ? 'text-red-600' : 'text-indigo-600 hover:text-indigo-800'}`}
                                >
                                    {speakingSection === 'detailed' ? '⏹️ Stop' : '🔊 Listen'}
                                </button>
                                <button
                                    onClick={() => copyToClipboard(notes.detailedNotes)}
                                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                                >
                                    📋 Copy
                                </button>
                            </div>
                        </div>
                        <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">{notes.detailedNotes}</div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-bold text-gray-800">Key Concepts</h2>
                            <div className="flex space-x-3">
                                <button
                                    onClick={() => speakingSection === 'concepts' ? handleStopSpeak() : handleSpeak(notes.keyConcepts, 'concepts')}
                                    className={`text-sm font-medium flex items-center ${speakingSection === 'concepts' ? 'text-red-600' : 'text-indigo-600 hover:text-indigo-800'}`}
                                >
                                    {speakingSection === 'concepts' ? '⏹️ Stop' : '🔊 Listen'}
                                </button>
                                <button
                                    onClick={() => copyToClipboard(notes.keyConcepts)}
                                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                                >
                                    📋 Copy
                                </button>
                            </div>
                        </div>
                        <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">{notes.keyConcepts}</div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-bold text-gray-800">Revision Notes</h2>
                            <div className="flex space-x-3">
                                <button
                                    onClick={() => speakingSection === 'revision' ? handleStopSpeak() : handleSpeak(notes.revisionNotes, 'revision')}
                                    className={`text-sm font-medium flex items-center ${speakingSection === 'revision' ? 'text-red-600' : 'text-indigo-600 hover:text-indigo-800'}`}
                                >
                                    {speakingSection === 'revision' ? '⏹️ Stop' : '🔊 Listen'}
                                </button>
                                <button
                                    onClick={() => copyToClipboard(notes.revisionNotes)}
                                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                                >
                                    📋 Copy
                                </button>
                            </div>
                        </div>
                        <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">{notes.revisionNotes}</div>
                    </div>
                </div>
            )}
        </div>
    )
}
