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
        const type = searchParams.get("type") // "youtube" or "document" or null for all
        const limit = parseInt(searchParams.get("limit") || "20")
        const offset = parseInt(searchParams.get("offset") || "0")

        const where: any = { userId: session.user.id }
        if (type) {
            where.type = type
        }

        const notes = await prisma.note.findMany({
            where,
            select: {
                id: true,
                title: true,
                type: true,
                sourceUrl: true,
                summary: true,
                detailedNotes: true,
                keyConcepts: true,
                revisionNotes: true,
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

        return NextResponse.json({ notes })
    } catch (error) {
        console.error("Error fetching notes:", error)
        return NextResponse.json(
            { error: "Failed to fetch notes" },
            { status: 500 }
        )
    }
}
