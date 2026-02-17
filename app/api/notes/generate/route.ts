import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { getYouTubeTranscript } from "@/lib/youtubeTranscript"
import { generateStudyNotes } from "@/lib/aiProcessor"

export async function POST(req: NextRequest) {
    try {
        const session = await auth()

        if (!session || !session.user.isApproved) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            )
        }

        const { videoUrl, documentId } = await req.json()

        let content = ""
        let title = ""
        let type = ""
        let sourceUrl = null
        let docId = null

        if (videoUrl) {
            // YouTube video notes
            type = "youtube"
            sourceUrl = videoUrl
            title = `YouTube Video Notes - ${new Date().toLocaleDateString()}`
            content = await getYouTubeTranscript(videoUrl)
        } else if (documentId) {
            // Document notes
            type = "document"
            docId = documentId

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

            title = `Study Notes - ${document.originalName}`
            content = document.extractedText
        } else {
            return NextResponse.json(
                { error: "Either videoUrl or documentId is required" },
                { status: 400 }
            )
        }

        if (!content || content.trim().length === 0) {
            return NextResponse.json(
                { error: "No content available to generate notes" },
                { status: 400 }
            )
        }

        // Generate study notes
        const notes = await generateStudyNotes(content, title)

        // Save to database
        const savedNote = await prisma.note.create({
            data: {
                userId: session.user.id,
                title,
                type,
                sourceUrl,
                documentId: docId,
                summary: notes.summary,
                detailedNotes: notes.detailedNotes,
                keyConcepts: notes.keyConcepts,
                revisionNotes: notes.revisionNotes
            }
        })

        return NextResponse.json({
            success: true,
            note: {
                id: savedNote.id,
                title: savedNote.title,
                summary: savedNote.summary,
                detailedNotes: savedNote.detailedNotes,
                keyConcepts: savedNote.keyConcepts,
                revisionNotes: savedNote.revisionNotes,
                createdAt: savedNote.createdAt
            }
        })
    } catch (error) {
        console.error("Notes generation error:", error)
        return NextResponse.json(
            { error: error instanceof Error ? error.message : "Failed to generate notes" },
            { status: 500 }
        )
    }
}
