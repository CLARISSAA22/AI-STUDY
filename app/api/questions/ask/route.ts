import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { chunkText, findRelevantChunks } from "@/lib/documentChunker"
import { generateAnswer } from "@/lib/aiProcessor"

export async function POST(req: NextRequest) {
    try {
        const session = await auth()

        if (!session || !session.user.isApproved) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            )
        }

        const { question, workspaceId, documentId, useWebSearch } = await req.json()

        if (!question) {
            return NextResponse.json(
                { error: "Question is required" },
                { status: 400 }
            )
        }

        let documents: any[] = []

        // Get documents based on workspace or single document
        if (workspaceId) {
            const workspace = await prisma.workspace.findFirst({
                where: {
                    id: workspaceId,
                    userId: session.user.id
                },
                include: {
                    documents: {
                        include: {
                            document: true
                        }
                    }
                }
            })

            if (!workspace) {
                return NextResponse.json(
                    { error: "Workspace not found" },
                    { status: 404 }
                )
            }

            documents = workspace.documents.map(d => d.document)
        } else if (documentId) {
            const document = await prisma.document.findFirst({
                where: {
                    id: documentId,
                    userId: session.user.id
                }
            })

            if (!document) {
                return NextResponse.json(
                    { error: "Document not found" },
                    { status: 404 }
                )
            }

            documents = [document]
        } else {
            return NextResponse.json(
                { error: "Either workspaceId or documentId is required" },
                { status: 400 }
            )
        }

        // Create chunks from all documents
        const allChunks: Array<{ text: string; docId: string; docName: string }> = []

        documents.forEach((doc: any) => {
            const chunks = chunkText(doc.extractedText)
            chunks.forEach(chunk => {
                allChunks.push({
                    text: chunk,
                    docId: doc.id,
                    docName: doc.originalName
                })
            })
        })

        // Find relevant chunks
        const relevantChunks = findRelevantChunks(question, allChunks, 5)

        if (relevantChunks.length === 0 && !useWebSearch) {
            return NextResponse.json({
                success: true,
                answer: "I couldn't find relevant information in the documents to answer your question.",
                sources: []
            })
        }

        // Perform web search if requested
        let webResults: any[] = []
        if (useWebSearch) {
            const { searchWeb } = await import("@/lib/firecrawl")
            webResults = await searchWeb(question)
        }

        // Generate answer
        const context = relevantChunks.map(c => `Scan from "${c.docName}":\n${c.text}`)
        const webContext = webResults.map(r => `Web Source (${r.title}):\n${r.content}`)

        const answer = await generateAnswer(question, context, webContext)

        // Group sources by document
        const sourcesMap = new Map<string, { documentId: string; documentName: string; snippets: string[] }>()

        relevantChunks.forEach(chunk => {
            if (!sourcesMap.has(chunk.docId)) {
                sourcesMap.set(chunk.docId, {
                    documentId: chunk.docId,
                    documentName: chunk.docName,
                    snippets: []
                })
            }
            sourcesMap.get(chunk.docId)!.snippets.push(chunk.text.substring(0, 200) + "...")
        })

        const webSources = webResults.map(r => ({
            documentId: "web",
            documentName: `Analyzed Web Result: ${r.title}`,
            snippets: [r.url]
        }))

        const sources = [...Array.from(sourcesMap.values()), ...webSources]

        // Save to history
        await prisma.questionHistory.create({
            data: {
                userId: session.user.id,
                question,
                answer,
                sources: sources as any,
                usedWebSearch: useWebSearch || false,
                workspaceId,
                documentId
            }
        })

        return NextResponse.json({
            success: true,
            answer,
            sources
        })
    } catch (error) {
        console.error("Question answering error:", error)
        return NextResponse.json(
            { error: "Failed to answer question" },
            { status: 500 }
        )
    }
}
