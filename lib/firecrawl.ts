export async function searchWeb(query: string): Promise<{
    title: string
    url: string
    content: string
}[]> {
    const apiKey = process.env.FIRECRAWL_API_KEY

    if (!apiKey) {
        console.warn("Firecrawl API key not found")
        return []
    }

    try {
        const response = await fetch("https://api.firecrawl.dev/v0/search", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                query,
                pageOptions: {
                    fetchPageContent: true
                }
            })
        })

        if (!response.ok) {
            throw new Error(`Firecrawl API error: ${response.statusText}`)
        }

        const data = await response.json()

        if (!data.success || !data.data) {
            return []
        }

        return data.data.slice(0, 3).map((item: any) => ({
            title: item.title || "No Title",
            url: item.url,
            content: item.markdown || item.content || ""
        }))
    } catch (error) {
        console.error("Web search error:", error)
        return []
    }
}
