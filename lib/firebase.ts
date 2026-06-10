// Mocked Firebase implementation for development/testing without real credentials.
// Replace with real firebase initialization when ready.

export interface HistoryEntry {
  id: string;
  mode: "encrypt" | "decrypt";
  inputPreview: string;
  outputPreview: string;
  passphraseHash: string; // Fake hash
  inputBytes: number;
  outputBytes: number;
  durationMs: number;
  timestamp: Date;
}

// In-memory store for mocked history
let mockHistory: HistoryEntry[] = [];
let listeners: Array<(entries: HistoryEntry[]) => void> = [];

export const db = {
  // Mock adding a document to a collection
  addHistoryEntry: async (entry: Omit<HistoryEntry, "id" | "timestamp">) => {
    const newEntry: HistoryEntry = {
      ...entry,
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date(),
    };
    mockHistory = [newEntry, ...mockHistory].slice(0, 10); // keep last 10
    
    // Notify listeners
    listeners.forEach(listener => listener(mockHistory));
    return newEntry.id;
  },
  
  // Mock subscribing to collection
  onHistorySnapshot: (callback: (entries: HistoryEntry[]) => void) => {
    listeners.push(callback);
    callback(mockHistory); // Initial call
    return () => {
      listeners = listeners.filter(l => l !== callback);
    };
  },

  clearHistory: async () => {
    mockHistory = [];
    listeners.forEach(listener => listener(mockHistory));
  }
};

export async function hashPassphrase(passphrase: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(passphrase);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}
