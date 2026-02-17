import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { processDocument } from "@/lib/documentProcessor"
import { writeFile, mkdir } from "fs/promises"
import path from "path"

export async function POST(req: NextRequest) {
    try {
        const session = await auth()

        if (!session || !session.user.isApproved) {
            return NextResponse.json(
                { error: "Unauthorized. Please wait for admin approval." },
                { status: 401 }
            )
        }

        const formData = await req.formData()
        const file = formData.get("file") as File

        if (!file) {
            return NextResponse.json(
                { error: "No file provided" },
                { status: 400 }
            )
        }

        // Validate file type
        const allowedTypes = [
            "application/pdf",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "text/plain"
        ]

        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json(
                { error: "Invalid file type. Only PDF, DOCX, and TXT files are allowed." },
                { status: 400 }
            )
        }

        // Validate file size (10MB)
        const maxSize = 10 * 1024 * 1024
        if (file.size > maxSize) {
            return NextResponse.json(
                { error: "File size exceeds 10MB limit" },
                { status: 400 }
            )
        }

        // Read file buffer
        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)

        // Extract text
        const extractedText = await processDocument(buffer, file.type)

        if (!extractedText || extractedText.trim().length === 0) {
            return NextResponse.json(
                { error: "Could not extract text from document" },
                { status: 400 }
            )
        }

        // Save file
        let filepath: string
        const filename = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`

        if (process.env.BLOB_READ_WRITE_TOKEN) {
            // Upload to Vercel Blob
            const { put } = await import("@vercel/blob")
            const blob = await put(filename, file, {
                access: "public",
            })
            filepath = blob.url
        } else {
            // Save to local disk (fallback)
            const uploadDir = path.join(process.cwd(), "uploads")
            await mkdir(uploadDir, { recursive: true })

            filepath = path.join(uploadDir, filename)
            await writeFile(filepath, buffer)
        }

        // Save to database
        const document = await prisma.document.create({
            data: {
                userId: session.user.id,
                filename,
                originalName: file.name,
                fileType: file.type,
                fileSize: file.size,
                filePath: filepath,
                extractedText
            }
        })

        return NextResponse.json({
            success: true,
            document: {
                id: document.id,
                filename: document.originalName,
                fileType: document.fileType,
                fileSize: document.fileSize,
                uploadedAt: document.uploadedAt,
                textLength: extractedText.length
            }
        })
    } catch (error) {
        console.error("Document upload error:", error)
        return NextResponse.json(
            { error: "Failed to upload document" },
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

        const documents = await prisma.document.findMany({
            where: { userId: session.user.id },
            select: {
                id: true,
                filename: true,
                originalName: true,
                fileType: true,
                fileSize: true,
                uploadedAt: true
            },
            orderBy: { uploadedAt: "desc" }
        })

        return NextResponse.json({ documents })
    } catch (error) {
        console.error("Error fetching documents:", error)
        return NextResponse.json(
            { error: "Failed to fetch documents" },
            { status: 500 }
        )
    }
}
