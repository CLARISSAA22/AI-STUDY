export function chunkText(
    text: string,
    chunkSize: number = 500,
    overlap: number = 50
): string[] {
    const words = text.split(/\s+/)
    const chunks: string[] = []

    for (let i = 0; i < words.length; i += chunkSize - overlap) {
        const chunk = words.slice(i, i + chunkSize).join(" ")
        if (chunk.trim()) {
            chunks.push(chunk)
        }
    }

    return chunks
}

export function findRelevantChunks(
    query: string,
    chunks: Array<{ text: string; docId: string; docName: string }>,
    topK: number = 5
): Array<{ text: string; docId: string; docName: string; score: number }> {
    const queryWords = query.toLowerCase().split(/\s+/)

    const scoredChunks = chunks.map((chunk) => {
        const chunkWords = chunk.text.toLowerCase().split(/\s+/)
        let score = 0

        // Simple keyword matching score
        queryWords.forEach((qWord) => {
            chunkWords.forEach((cWord) => {
                if (cWord.includes(qWord) || qWord.includes(cWord)) {
                    score += 1
                }
            })
        })

        return { ...chunk, score }
    })

    // Sort by score and return top K
    return scoredChunks
        .sort((a, b) => b.score - a.score)
        .slice(0, topK)
        .filter((chunk) => chunk.score > 0)
}
