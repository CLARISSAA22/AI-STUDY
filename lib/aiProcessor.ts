import OpenAI from "openai"

const openai = new OpenAI({
    apiKey: process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY,
    baseURL: process.env.GROQ_API_KEY
        ? "https://api.groq.com/openai/v1"
        : "https://openrouter.ai/api/v1"
})

export async function generateAnswer(
    question: string,
    context: string[],
    webContext?: string[]
): Promise<string> {
    const contextText = context.join("\n\n")
    const webContextText = webContext ? webContext.join("\n\n") : ""

    const systemPrompt = `You are a helpful AI assistant. Answer questions based on the provided context. 
If the context doesn't contain enough information, say so clearly.`

    const userPrompt = `Question: ${question}

Document Context:
${contextText}

${webContextText ? `Web Search Results:\n${webContextText}\n` : ""}

Provide a clear, concise answer based on the context above.`

    try {
        const response = await openai.chat.completions.create({
            model: process.env.GROQ_API_KEY ? "llama-3.3-70b-versatile" : "openai/gpt-4o-mini",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt }
            ],
            temperature: 0.7,
            max_tokens: 1000
        })

        return response.choices[0]?.message?.content || "No answer generated"
    } catch (error) {
        console.error("AI generation error:", error)
        throw new Error("Failed to generate answer")
    }
}

export async function generateStudyNotes(content: string, title: string): Promise<{
    summary: string
    detailedNotes: string
    keyConcepts: string
    revisionNotes: string
}> {
    const systemPrompt = `You are an expert study assistant. Generate comprehensive study notes from the provided content.`

    const userPrompt = `Create detailed study notes for: "${title}"

Content:
${content}

Generate:
1. Summary (2-3 paragraphs)
2. Detailed Notes (organized with headings)
3. Key Concepts (bullet points)
4. Revision Notes (concise bullet points for quick review)`

    try {
        const response = await openai.chat.completions.create({
            model: process.env.GROQ_API_KEY ? "llama-3.3-70b-versatile" : "openai/gpt-4o-mini",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt }
            ],
            temperature: 0.7,
            max_tokens: 2000
        })

        const content = response.choices[0]?.message?.content || ""

        // Parse the response into sections
        const sections = content.split(/\d+\.\s+/)

        return {
            summary: sections[1] || "",
            detailedNotes: sections[2] || "",
            keyConcepts: sections[3] || "",
            revisionNotes: sections[4] || ""
        }
    } catch (error) {
        console.error("Study notes generation error:", error)
        throw new Error("Failed to generate study notes")
    }
}

export async function generateQuiz(content: string, title?: string): Promise<Array<{
    question: string
    options: string[]
    correctAnswer: number
    explanation: string
}>> {
    const systemPrompt = `You are a teacher creating a multiple-choice quiz. 
Output MUST be a valid JSON array of objects.
Each object must have:
- "question": string
- "options": array of 4 strings
- "correctAnswer": number (0-3 index of correct option)
- "explanation": string (brief explanation of why the answer is correct)
Do not include any markdown formatting or text outside the JSON array.`

    const userPrompt = `Create a 5-question multiple choice quiz based on the following content:
    
Title: ${title || "Study Material"}

Content:
${content.slice(0, 15000)}`

    try {
        const response = await openai.chat.completions.create({
            model: process.env.GROQ_API_KEY ? "llama-3.3-70b-versatile" : "openai/gpt-4o-mini",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt }
            ],
            temperature: 0.5,
            response_format: { type: "json_object" }
        })

        const contentSafe = response.choices[0]?.message?.content || "[]"
        const result = JSON.parse(contentSafe)

        if (result.questions && Array.isArray(result.questions)) {
            return result.questions
        } else if (result.quiz && Array.isArray(result.quiz)) {
            return result.quiz
        } else if (Array.isArray(result)) {
            return result
        }

        return []
    } catch (error) {
        console.error("Quiz generation error:", error)
        return []
    }
}

export async function generateFlashcards(content: string): Promise<Array<{ front: string, back: string }>> {
    const systemPrompt = `You are an expert study aid creator. Create flashcards for spaced repetition.
Output MUST be a valid JSON array of objects.
Each object must have:
- "front": string (concept, term, or question)
- "back": string (definition, explanation, or answer)
Do not include any markdown formatting or text outside the JSON array.`

    const userPrompt = `Create 10 flashcards based on the following content:

Content:
${content.slice(0, 15000)}`

    try {
        const response = await openai.chat.completions.create({
            model: process.env.GROQ_API_KEY ? "llama-3.3-70b-versatile" : "openai/gpt-4o-mini",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt }
            ],
            temperature: 0.5,
            response_format: { type: "json_object" }
        })

        const contentSafe = response.choices[0]?.message?.content || "[]"
        const result = JSON.parse(contentSafe)

        if (result.flashcards && Array.isArray(result.flashcards)) {
            return result.flashcards
        } else if (Array.isArray(result)) {
            return result
        }

        return []
    } catch (error) {
        console.error("Flashcard generation error:", error)
        return []
    }
}
