import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, addDoc, query, where, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export default function ChatBubble() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const [sessionId, setSessionId] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let sid = localStorage.getItem('chat_session_id');
    if (!sid) {
      sid = 'session_' + Math.random().toString(36).substring(2, 11);
      localStorage.setItem('chat_session_id', sid);
    }
    setSessionId(sid);
  }, []);

  useEffect(() => {
    if (!sessionId) return;

    const currentUserId = auth.currentUser?.uid || sessionId;

    const q = query(
      collection(db, 'messages'),
      where('senderId', 'in', [currentUserId, 'admin']),
      where('receiverId', 'in', [currentUserId, 'admin']),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs);
      setTimeout(() => {
        if (scrollRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
      }, 100);
    });

    return () => unsubscribe();
  }, [sessionId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !sessionId) return;
    
    const currentUserId = auth.currentUser?.uid || sessionId;

    try {
      await addDoc(collection(db, 'messages'), {
        senderId: currentUserId,
        receiverId: 'admin',
        text: message,
        timestamp: serverTimestamp(),
        read: false,
        userName: auth.currentUser?.displayName || 'Visitor'
      });
      setMessage('');
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  if (window.location.pathname.startsWith('/admin')) return null;

  return (
    <>
      <div className="fixed bottom-8 right-8 z-[100]">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="w-16 h-16 bg-[#7ED321] text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform active:scale-95"
        >
          {isOpen ? <X className="w-8 h-8" /> : <MessageCircle className="w-8 h-8" />}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-28 right-8 w-96 bg-white rounded-[2.5rem] shadow-2xl z-[100] border border-slate-100 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="p-6 bg-[#7ED321] text-white">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-xl">Chat Support</h3>
                  <p className="text-sm font-medium text-white/80">Online & Ready to Help</p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 p-6 h-[400px] overflow-y-auto space-y-4 bg-slate-50"
            >
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center p-8">
                   <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mb-4 border border-slate-100">
                     <MessageCircle className="w-6 h-6 text-[#7ED321]" />
                   </div>
                   <p className="text-slate-400 text-sm font-bold">Start a conversation with our support team!</p>
                </div>
              )}
              {messages.map((msg) => {
                const isMe = msg.senderId === (auth.currentUser?.uid || sessionId);
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-4 rounded-2xl ${
                      isMe 
                        ? 'bg-[#7ED321] text-white rounded-tr-none' 
                        : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                    }`}>
                      {msg.text && <p className="text-sm font-medium">{msg.text}</p>}
                      {msg.attachment && (
                        <div className="mt-2 rounded-lg overflow-hidden border border-black/5">
                          <img src={msg.attachment} className="max-w-full h-auto" />
                        </div>
                      )}
                      {msg.timestamp && (
                        <p className={`text-[10px] mt-1 font-bold ${isMe ? 'text-white/60' : 'text-slate-300'}`}>
                          {new Date(msg.timestamp?.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-6 bg-white border-t border-slate-50">
              <div className="flex gap-3">
                <input 
                  type="text" 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-[#7ED321] font-medium"
                />
                <button 
                  type="submit"
                  className="w-12 h-12 bg-[#7ED321] text-white rounded-2xl flex items-center justify-center hover:bg-[#6fba1d] transition-colors"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
