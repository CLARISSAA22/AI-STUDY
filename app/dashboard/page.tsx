"use client"

export default function DashboardPage() {
    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <div className="text-4xl mb-2">📝</div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">AI Study Notes</h3>
                    <p className="text-gray-600">
                        Generate comprehensive study notes from YouTube videos or uploaded documents
                    </p>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                    <div className="text-4xl mb-2">📄</div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">Documents</h3>
                    <p className="text-gray-600">
                        Upload and manage your PDF, DOCX, and TXT files
                    </p>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                    <div className="text-4xl mb-2">🗂️</div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">Workspaces</h3>
                    <p className="text-gray-600">
                        Organize multiple documents into workspaces for better management
                    </p>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                    <div className="text-4xl mb-2">❓</div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">Ask Questions</h3>
                    <p className="text-gray-600">
                        Get AI-powered answers from your documents with source attribution
                    </p>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                    <div className="text-4xl mb-2">📚</div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">History</h3>
                    <p className="text-gray-600">
                        View your previous study notes and question-answer history
                    </p>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                    <div className="text-4xl mb-2">🔍</div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">Web Search</h3>
                    <p className="text-gray-600">
                        Enhance answers with deep web search when document info isn't enough
                    </p>
                </div>
            </div>

            <div className="mt-8 bg-blue-50 border-l-4 border-blue-500 p-6 rounded">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">Getting Started</h3>
                <ol className="list-decimal list-inside text-blue-800 space-y-2">
                    <li>Upload your documents in the Documents section</li>
                    <li>Create workspaces to organize related documents</li>
                    <li>Ask questions about your documents</li>
                    <li>Generate AI study notes from videos or documents</li>
                    <li>Review your history anytime</li>
                </ol>
            </div>
        </div>
    )
}
