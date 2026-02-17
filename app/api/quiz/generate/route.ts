import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { generateQuiz } from "@/lib/aiProcessor"

export async function POST(req: NextRequest) {
    try {
        const session = await auth()

        if (!session || !session.user.isApproved) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            )
        }

        const { content, title } = await req.json()

        if (!content) {
            return NextResponse.json(
                { error: "Content is required to generate a quiz" },
                { status: 400 }
            )
        }

        const quiz = await generateQuiz(content, title)

        return NextResponse.json({
            success: true,
            quiz
        })
    } catch (error) {
        console.error("Quiz API error:", error)
        return NextResponse.json(
            { error: "Failed to generate quiz" },
            { status: 500 }
        )
    }
}
