import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
    try {
        const session = await auth()

        if (!session || !session.user.isApproved) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            )
        }

        const { searchParams } = new URL(req.url)
        const limit = parseInt(searchParams.get("limit") || "20")
        const offset = parseInt(searchParams.get("offset") || "0")

        const history = await prisma.questionHistory.findMany({
            where: { userId: session.user.id },
            select: {
                id: true,
                question: true,
                answer: true,
                sources: true,
                usedWebSearch: true,
                createdAt: true,
                document: {
                    select: {
                        id: true,
                        originalName: true
                    }
                }
            },
            orderBy: { createdAt: "desc" },
            take: limit,
            skip: offset
        })

        return NextResponse.json({ history })
    } catch (error) {
        console.error("Error fetching question history:", error)
        return NextResponse.json(
            { error: "Failed to fetch history" },
            { status: 500 }
        )
    }
}
