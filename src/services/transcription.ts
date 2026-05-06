/**
 * Service for handling transcription via Groq's Whisper API.
 */

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

export async function transcribeAudio(audioBlob: Blob): Promise<string | null> {
  if (!GROQ_API_KEY || GROQ_API_KEY === "MY_GROQ_API_KEY") {
    console.error("Groq API key not configured");
    return null;
  }

  const formData = new FormData();
  formData.append("file", audioBlob, "audio.webm");
  formData.append("model", "whisper-large-v3");
  formData.append("response_format", "json");
  formData.append("language", "en");

  try {
    const response = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || "Transcription failed");
    }

    const result = await response.json();
    return result.text;
  } catch (error) {
    console.error("Transcription error:", error);
    return null;
  }
}

/**
 * Utility class to record audio from the microphone
 */
export class AudioRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];

  async start() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.mediaRecorder = new MediaRecorder(stream);
    this.chunks = [];

    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        this.chunks.push(e.data);
      }
    };

    this.mediaRecorder.start();
  }

  async stop(): Promise<Blob> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder) {
        resolve(new Blob());
        return;
      }

      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.chunks, { type: "audio/webm" });
        resolve(blob);
        // Stop all tracks to release the microphone
        this.mediaRecorder?.stream.getTracks().forEach((track) => track.stop());
      };

      this.mediaRecorder.stop();
    });
  }

  get state() {
    return this.mediaRecorder?.state || "inactive";
  }
}
