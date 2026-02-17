import { YoutubeTranscript } from "youtube-transcript"

export async function getYouTubeTranscript(videoUrl: string): Promise<string> {
    try {
        // Extract video ID from URL
        const videoId = extractVideoId(videoUrl)

        if (!videoId) {
            throw new Error("Invalid YouTube URL")
        }

        // Fetch transcript
        const transcript = await YoutubeTranscript.fetchTranscript(videoId)

        // Combine all transcript segments
        const fullText = transcript.map(item => item.text).join(" ")

        return fullText
    } catch (error) {
        console.error("Transcript fetch error:", error)
        throw new Error("Failed to fetch YouTube transcript")
    }
}

function extractVideoId(url: string): string | null {
    const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
        /youtube\.com\/embed\/([^&\n?#]+)/,
        /youtube\.com\/v\/([^&\n?#]+)/
    ]

    for (const pattern of patterns) {
        const match = url.match(pattern)
        if (match && match[1]) {
            return match[1]
        }
    }

    return null
}
