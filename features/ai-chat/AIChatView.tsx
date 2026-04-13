"use client";
import { useState, useEffect, useRef } from 'react';
import { auth, db } from '@/lib/firebase/client';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { C } from '@/utils/constants';
import toast from 'react-hot-toast';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: any;
}

export function AIChatView() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, `chats/${user.uid}/messages`), orderBy('timestamp'));
    const unsubscribe = onSnapshot(q, (snap) => {
      const msgs: Message[] = [];
      snap.forEach(doc => {
        const data = doc.data();
        msgs.push({ id: doc.id, text: data.text, isUser: data.isUser, timestamp: data.timestamp });
      });
      setMessages(msgs);
    });
    return unsubscribe;
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || !user || loading) return;
    const text = input.trim();
    setInput('');
    setLoading(true);

    // User message
    await addDoc(collection(db, `chats/${user.uid}/messages`), {
      text,
      isUser: true,
      timestamp: serverTimestamp(),
    });

    // AI response (Gemini placeholder)
    setTimeout(async () => {
      const aiResponse = `AI Assistant: Here's help with "${text}". Resume AI features are available in dashboard. (Add NEXT_PUBLIC_GEMINI_API_KEY for real Gemini integration.)`;
      await addDoc(collection(db, `chats/${user.uid}/messages`), {
        text: aiResponse,
        isUser: false,
        timestamp: serverTimestamp(),
      });
      setLoading(false);
    }, 1000);
  };

  if (!user) return null;

  return (
    <div className="fixed bottom-6 right-6 w-80 h-96 bg-card border border-border rounded-2xl shadow-2xl flex flex-col z-50">
      <div className="p-4 border-b border-border flex items-center gap-2">
        <div className="w-8 h-8 bg-gradient-to-r from-accent to-teal rounded-full flex items-center justify-center text-white font-bold text-sm">AI</div>
        <div>
          <div className="font-semibold text-sm">AI Assistant</div>
          <div className="text-xs text-muted-foreground">Helping with your needs</div>
        </div>
      </div>
      <div className="flex-1 p-4 overflow-y-auto bg-surface/50 rounded-xl m-2">
        {messages.map(msg => (
          <div key={msg.id} className={`mb-2 ${msg.isUser ? 'text-right' : 'text-left'}`}>
            <div className={`inline-block p-2 rounded-lg max-w-xs ${msg.isUser ? 'bg-accent text-white' : 'bg-muted'}`}>
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-left mb-2">
            <div className="inline-block p-2 bg-muted rounded-lg">AI typing...</div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-3 border-t border-border flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask AI assistant..."
          className="flex-1 bg-surface border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent"
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
        />
        <button onClick={sendMessage} disabled={loading || !input.trim()} className="w-8 h-8 bg-accent hover:bg-accent/90 text-white rounded-lg flex items-center justify-center disabled:opacity-50">
          →
        </button>
      </div>
    </div>
  );
}

