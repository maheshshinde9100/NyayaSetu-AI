from collections import defaultdict
from app.services.database import save_message, get_messages

# In-memory session storage (simple version)
conversation_store = defaultdict(list)

MAX_HISTORY = 5  # last 5 messages


def add_message(session_id: str, role: str, content: str):
    # Save to DB for persistence
    save_message(session_id, role, content)
    
    # Also update in-memory cache
    conversation_store[session_id].append({
        "role": role,
        "content": content
    })

    # keep only last N messages in memory
    if len(conversation_store[session_id]) > MAX_HISTORY:
        conversation_store[session_id] = conversation_store[session_id][-MAX_HISTORY:]


def get_history(session_id: str):
    # If not in cache, try to load from DB
    if not conversation_store[session_id]:
        db_messages = get_messages(session_id)
        if db_messages:
            conversation_store[session_id] = db_messages[-MAX_HISTORY:]
    
    return conversation_store[session_id]


def clear_history(session_id: str):
    # Clear cache
    conversation_store[session_id] = []
    
    # Clear DB
    from app.services.database import DB_PATH
    import sqlite3
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM messages WHERE session_id = ?", (session_id,))
    conn.commit()
    conn.close()