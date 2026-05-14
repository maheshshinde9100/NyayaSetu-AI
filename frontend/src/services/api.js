const BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export const sendMessageToBackend = async (message, token, session_id = "default-session") => {
  try {
    const headers = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE_URL}/chat`, {
      method: "POST",
      headers: headers,
      body: JSON.stringify({
        message: message,
        session_id: session_id,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("API ERROR:", errorText);
      throw new Error(`API failed: ${res.status}`);
    }

    const data = await res.json();
    if (!data) {
      throw new Error("Empty response from server");
    }

    return data;

  } catch (error) {
    console.error("🚨 Chat API error:", error);
    return {
      answer: "⚠️ Unable to connect to server. Please try again.",
      confidence: 0,
      sources: []
    };
  }
};

export const clearChatHistory = async (token, session_id = "default-session") => {
  try {
    const headers = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE_URL}/chat/${session_id}`, {
      method: "DELETE",
      headers: headers,
    });

    if (!res.ok) {
      throw new Error(`Failed to clear history: ${res.status}`);
    }

    return await res.json();
  } catch (error) {
    console.error("🚨 Clear history error:", error);
    throw error;
  }
};