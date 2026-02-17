import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest) {
    try {
        const session = await auth()

        if (!session || !session.user.isApproved) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            )
        }

        const { name, description, documentIds } = await req.json()

        if (!name) {
            return NextResponse.json(
                { error: "Workspace name is required" },
                { status: 400 }
            )
        }

        // Create workspace
        const workspace = await prisma.workspace.create({
            data: {
                userId: session.user.id,
                name,
                description
            }
        })

        // Add documents if provided
        if (documentIds && documentIds.length > 0) {
            await prisma.workspaceDocument.createMany({
                data: documentIds.map((docId: string) => ({
                    workspaceId: workspace.id,
                    documentId: docId
                }))
            })
        }

        return NextResponse.json({
            success: true,
            workspace: {
                id: workspace.id,
                name: workspace.name,
                description: workspace.description,
                documentCount: documentIds?.length || 0
            }
        })
    } catch (error) {
        console.error("Workspace creation error:", error)
        return NextResponse.json(
            { error: "Failed to create workspace" },
            { status: 500 }
        )
    }
}

export async function GET(req: NextRequest) {
    try {
        const session = await auth()

        if (!session || !session.user.isApproved) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            )
        }

        const workspaces = await prisma.workspace.findMany({
            where: { userId: session.user.id },
            include: {
                documents: {
                    include: {
                        document: {
                            select: {
                                id: true,
                                originalName: true,
                                fileType: true
                            }
                        }
                    }
                }
            },
            orderBy: { createdAt: "desc" }
        })

        return NextResponse.json({
            workspaces: workspaces.map((ws: any) => ({
                id: ws.id,
                name: ws.name,
                description: ws.description,
                documentCount: ws.documents.length,
                documents: ws.documents.map((d: any) => d.document),
                createdAt: ws.createdAt
            }))
        })
    } catch (error) {
        console.error("Error fetching workspaces:", error)
        return NextResponse.json(
            { error: "Failed to fetch workspaces" },
            { status: 500 }
        )
    }
}
