import sqlite3

def claim(db: sqlite3.Connection, key: str, fingerprint: str) -> str:
    """Atomic claim: the primary key lets only one caller win."""
    with db:
        won = db.execute("INSERT OR IGNORE INTO ops VALUES (?, ?)", (key, fingerprint)).rowcount
    if won:
        return "claimed"
    (stored,) = db.execute("SELECT fingerprint FROM ops WHERE key = ?", (key,)).fetchone()
    return "duplicate" if stored == fingerprint else "mismatch"

if __name__ == "__main__":
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE ops (key TEXT PRIMARY KEY, fingerprint TEXT NOT NULL)")
    assert [claim(db, "k", f) for f in ("a", "a", "b")] == ["claimed", "duplicate", "mismatch"]
    print("ok")
