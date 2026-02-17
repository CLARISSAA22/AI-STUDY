import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { generateFlashcards } from "@/lib/aiProcessor"

export async function POST(req: NextRequest) {
    try {
        const session = await auth()

        if (!session || !session.user.isApproved) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            )
        }

        const { content } = await req.json()

        if (!content) {
            return NextResponse.json(
                { error: "Content is required" },
                { status: 400 }
            )
        }

        const flashcards = await generateFlashcards(content)

        return NextResponse.json({ flashcards })

    } catch (error) {
        console.error("Error generating flashcards:", error)
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        )
    }
}
