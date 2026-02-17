import * as pdfParse from "pdf-parse"
import mammoth from "mammoth"

export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
    try {
        const data = await (pdfParse as any).default(buffer)
        return data.text
    } catch (error) {
        console.error("PDF extraction error:", error)
        throw new Error("Failed to extract text from PDF")
    }
}

export async function extractTextFromDOCX(buffer: Buffer): Promise<string> {
    try {
        const result = await mammoth.extractRawText({ buffer })
        return result.value
    } catch (error) {
        console.error("DOCX extraction error:", error)
        throw new Error("Failed to extract text from DOCX")
    }
}

export async function extractTextFromTXT(buffer: Buffer): Promise<string> {
    try {
        return buffer.toString("utf-8")
    } catch (error) {
        console.error("TXT extraction error:", error)
        throw new Error("Failed to extract text from TXT")
    }
}

export async function processDocument(
    buffer: Buffer,
    fileType: string
): Promise<string> {
    const type = fileType.toLowerCase()

    if (type === "pdf" || type === "application/pdf") {
        return extractTextFromPDF(buffer)
    } else if (
        type === "docx" ||
        type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
        return extractTextFromDOCX(buffer)
    } else if (type === "txt" || type === "text/plain") {
        return extractTextFromTXT(buffer)
    } else {
        throw new Error(`Unsupported file type: ${type}`)
    }
}
