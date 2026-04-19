import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Hash, MessageSquare, Clock, User, ChevronRight, Shield, FileBox, FileSignature, Plus, CheckCircle2, Lock, Unlock, Users, TrendingUp, AlertCircle, FileText } from 'lucide-react';
import { DealRoom, Message, Startup, Document, TermSheet, DueDiligenceStep, Syndicate } from '../types';
import { formatCurrency, cn } from '../lib/utils';

interface DealRoomProps {
  userId: string;
  userRole: 'INVESTOR' | 'FOUNDER';
}

export const DealRoomSection: React.FC<DealRoomProps> = ({ userId, userRole }) => {
  const [rooms, setRooms] = useState<(DealRoom & { startup: Startup })[]>([]);
  const [activeRoom, setActiveRoom] = useState<DealRoom & { startup: Startup } | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'CHAT' | 'VAULT' | 'TERM_SHEET'>('CHAT');
  const socketRef = useRef<Socket | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchRooms();
    socketRef.current = io();

    socketRef.current.on('new-message', (message: Message) => {
      setMessages(prev => [...prev, message]);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [userId]);

  useEffect(() => {
    if (activeRoom) {
      setMessages(activeRoom.messages || []);
      socketRef.current?.emit('join-room', activeRoom.id);
    }
  }, [activeRoom]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/deal-rooms?userId=${userId}`);
      const data = await res.json();
      setRooms(data);
    } catch (err) {
      console.error("Failed to fetch rooms", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeRoom) return;

    socketRef.current?.emit('send-message', {
      roomId: activeRoom.id,
      message: {
        senderId: userId,
        text: inputText,
      }
    });

    setInputText('');
  };

  return (
    <div className="flex h-[calc(100vh-180px)] bg-white border border-brand-border rounded-[24px] overflow-hidden shadow-sm">
      {/* Sidebar - Rooms List */}
      <div className="w-[320px] border-r border-brand-border flex flex-col bg-gray-50/30">
        <div className="p-6 border-b border-brand-border bg-white">
          <h2 className="text-xl font-bold text-brand-text-main flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-brand-primary" />
            Deal Rooms
          </h2>
          <p className="text-xs text-brand-text-muted mt-1">Active negotiations & tracking</p>
        </div>
        
        <div className="flex-grow overflow-y-auto">
          {loading ? (
            <div className="p-10 text-center text-brand-text-muted text-sm">Loading rooms...</div>
          ) : rooms.length === 0 ? (
            <div className="p-10 text-center">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                 <Hash className="w-6 h-6 text-gray-300" />
              </div>
              <p className="text-brand-text-muted text-sm">No active deals yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-brand-border">
              {rooms.map(room => (
                <div 
                  key={room.id}
                  onClick={() => setActiveRoom(room)}
                  className={cn(
                    "p-5 cursor-pointer transition-all hover:bg-white group",
                    activeRoom?.id === room.id ? "bg-white border-l-4 border-l-brand-primary" : "border-l-4 border-l-transparent"
                  )}
                >
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-bold text-brand-text-main text-sm truncate">{room.startup.companyName}</h3>
                    <span className="text-[10px] bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded-full font-bold">
                       {room.status}
                    </span>
                  </div>
                  <p className="text-xs text-brand-text-muted line-clamp-1 mb-2">
                    {(room.messages || [])[(room.messages || []).length - 1]?.text || "Start a conversation..."}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] text-brand-text-muted font-medium">
                    <Clock className="w-3 h-3" />
                    {new Date(room.updatedAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-grow flex flex-col bg-white">
        {activeRoom ? (
          <>
            <div className="p-6 border-b border-brand-border flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-brand-primary/5 flex items-center justify-center font-bold text-brand-primary border border-brand-primary/20">
                  {activeRoom.startup.companyName.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-brand-text-main leading-tight">{activeRoom.startup.companyName} Deal</h3>
                  <p className="text-xs text-brand-text-muted flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {userRole === 'INVESTOR' ? "Founder: sarah@startup.com" : "Investor: sterling@vc.com"}
                  </p>
                </div>
              </div>
              
              <div className="flex bg-gray-100 p-1 rounded-xl border border-brand-border">
                <button 
                  onClick={() => setActiveTab('CHAT')}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2",
                    activeTab === 'CHAT' ? "bg-white text-brand-primary shadow-sm" : "text-brand-text-muted hover:text-brand-text-main"
                  )}
                >
                  <MessageSquare className="w-3.5 h-3.5" /> Chat
                </button>
                <button 
                  onClick={() => setActiveTab('VAULT')}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2",
                    activeTab === 'VAULT' ? "bg-white text-brand-primary shadow-sm" : "text-brand-text-muted hover:text-brand-text-main"
                  )}
                >
                  <Shield className="w-3.5 h-3.5" /> Vault
                </button>
                <button 
                  onClick={() => setActiveTab('TERM_SHEET')}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2",
                    activeTab === 'TERM_SHEET' ? "bg-white text-brand-primary shadow-sm" : "text-brand-text-muted hover:text-brand-text-main"
                  )}
                >
                  <FileSignature className="w-3.5 h-3.5" /> Term Sheet
                </button>
              </div>
            </div>

            <div className="flex-grow flex overflow-hidden">
              {/* Left Column: Tab Content */}
              <div className="flex-grow flex flex-col min-w-0 border-r border-brand-border bg-gray-50/10">
                {activeTab === 'CHAT' && (
                  <>
                    <div className="flex-grow overflow-y-auto p-6 space-y-4 bg-gray-50/30">
                      <AnimatePresence>
                        {messages.map((msg, i) => {
                          const isMine = msg.senderId === userId;
                          return (
                            <motion.div
                              key={msg.id}
                              initial={{ opacity: 0, y: 10, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              className={cn(
                                "flex flex-col max-w-[80%]",
                                isMine ? "ml-auto items-end" : "items-start"
                              )}
                            >
                              <div className={cn(
                                "px-4 py-3 rounded-2xl text-sm shadow-sm",
                                isMine 
                                  ? "bg-brand-primary text-white rounded-br-none" 
                                  : "bg-white border border-brand-border text-brand-text-main rounded-bl-none"
                              )}>
                                {msg.text}
                              </div>
                              <span className="text-[10px] text-brand-text-muted mt-1 font-medium px-1">
                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                      <div ref={scrollRef} />
                    </div>

                    <form onSubmit={handleSendMessage} className="p-6 border-t border-brand-border bg-white flex gap-3">
                      <input 
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Type your message about the deal..."
                        className="flex-grow bg-gray-50 border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-brand-primary text-sm shadow-inner"
                      />
                      <button 
                        type="submit"
                        disabled={!inputText.trim()}
                        className="bg-brand-primary text-white p-3 rounded-xl hover:bg-emerald-600 transition-all disabled:opacity-50 disabled:grayscale shadow-lg shadow-emerald-500/20"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                    </form>
                  </>
                )}

                {activeTab === 'VAULT' && (
                  <div className="flex-grow overflow-y-auto p-8 bg-white">
                    <div className="flex justify-between items-center mb-8">
                      <div>
                         <h2 className="text-xl font-bold text-brand-text-main">Document Vault</h2>
                         <p className="text-xs text-brand-text-muted">Sensitive financial & legal records (Watermarked)</p>
                      </div>
                      <button className="btn-primary py-2.5 text-xs flex items-center gap-2">
                        <Plus className="w-4 h-4" /> Upload Sensitive Doc
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      {activeRoom.startup.companyName === 'EcoFlow' && (
                        <>
                          <div className="p-4 bg-gray-50 border border-brand-border rounded-2xl flex items-center justify-between group hover:bg-white transition-all">
                             <div className="flex items-center gap-4">
                                <div className="p-3 bg-red-50 text-red-500 rounded-xl">
                                  <FileText className="w-6 h-6" />
                                </div>
                                <div>
                                   <h4 className="font-bold text-brand-text-main text-sm">FY25 Tax Returns.pdf</h4>
                                   <p className="text-[10px] text-brand-text-muted font-bold uppercase tracking-widest">SENSITIVE • VERIFIED</p>
                                </div>
                             </div>
                             <button className="p-2 border border-brand-border rounded-lg text-brand-text-muted hover:text-brand-primary hover:border-brand-primary transition-all">
                                <Lock className="w-4 h-4" />
                             </button>
                          </div>
                          <div className="p-4 bg-gray-50 border border-brand-border rounded-2xl flex items-center justify-between group hover:bg-white transition-all">
                             <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-50 text-blue-500 rounded-xl">
                                  <FileText className="w-6 h-6" />
                                </div>
                                <div>
                                   <h4 className="font-bold text-brand-text-main text-sm">Equity_CapTable_Final.xlsx</h4>
                                   <p className="text-[10px] text-brand-text-muted font-bold uppercase tracking-widest">SENSITIVE • INTERNAL</p>
                                </div>
                             </div>
                             <button className="flex items-center gap-2 px-3 py-1.5 bg-brand-primary/10 text-brand-primary rounded-lg text-[10px] font-bold">
                                <Unlock className="w-3 h-3" /> View Watermarked
                             </button>
                          </div>
                        </>
                      )}
                    </div>

                    <div className="mt-12 p-6 bg-amber-50 rounded-2xl border border-amber-100 flex gap-4">
                       <AlertCircle className="w-6 h-6 text-amber-500 shrink-0" />
                       <div className="text-xs">
                          <p className="font-bold text-amber-900 mb-1">Watermark Protcol Enabled</p>
                          <p className="text-amber-800 leading-relaxed">
                            All documents viewed in this vault are automatically watermarked with your identity to prevent unauthorized redistribution.
                          </p>
                       </div>
                    </div>
                  </div>
                )}

                {activeTab === 'TERM_SHEET' && (
                   <div className="flex-grow overflow-y-auto p-12 bg-white flex flex-col items-center justify-center text-center">
                      <div className="w-20 h-20 bg-emerald-50 text-brand-primary rounded-full flex items-center justify-center mb-6">
                        <FileSignature className="w-10 h-10" />
                      </div>
                      <h2 className="text-2xl font-bold text-brand-text-main mb-2">Term Sheet Builder</h2>
                      <p className="text-brand-text-muted text-sm max-w-md mb-8">
                        Generate a customized, non-binding MoU (Memorandum of Understanding) with standard investor rights in minutes.
                      </p>
                      <button className="btn-primary px-8 py-4 font-bold shadow-xl shadow-emerald-700/20">
                        Launch Guided Builder
                      </button>
                   </div>
                )}
              </div>

              {/* Right Column: Syndicates & Due Diligence */}
              <div className="w-[300px] flex flex-col bg-white overflow-y-auto p-6 space-y-8">
                 <div>
                   <h3 className="text-[10px] font-black text-brand-text-muted uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                     <TrendingUp className="w-3 h-3" /> Syndicate Status
                   </h3>
                   <div className="p-5 rounded-2xl bg-brand-primary/5 border border-brand-primary/10 text-center">
                      <p className="text-[10px] font-bold text-brand-primary uppercase mb-1">Total Pool Commitment</p>
                      <p className="text-2xl font-black text-brand-text-main mb-2 tracking-tighter">₹1.24 Cr</p>
                      <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden mb-4">
                         <div className="h-full bg-brand-primary w-[65%]" />
                      </div>
                      <button className="w-full py-2.5 bg-brand-primary text-white text-[10px] font-bold rounded-xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-2">
                        <Users className="w-3.5 h-3.5" /> Pool with Others
                      </button>
                   </div>
                 </div>

                 <div className="space-y-4">
                   <h3 className="text-[10px] font-black text-brand-text-muted uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                     <Shield className="w-3 h-3" /> Due Diligence
                   </h3>
                   <div className="space-y-3">
                      {(activeRoom.dueDiligence || []).map(step => (
                        <div key={step.id} className="flex items-start gap-3 group">
                           <div className={cn(
                             "w-5 h-5 rounded-md border mt-0.5 flex items-center justify-center transition-all",
                             step.status === 'VERIFIED' ? "bg-brand-primary border-brand-primary text-white" : "bg-white border-brand-border group-hover:border-brand-primary"
                           )}>
                             {step.status === 'VERIFIED' && <CheckCircle2 className="w-3.5 h-3.5" />}
                           </div>
                           <div>
                              <p className={cn("text-xs font-bold leading-tight", step.status === 'VERIFIED' ? "text-brand-text-muted line-through" : "text-brand-text-main")}>
                                {step.title}
                              </p>
                              <p className="text-[9px] text-brand-text-muted mt-0.5">{step.category}</p>
                           </div>
                        </div>
                      ))}
                      <button className="w-full py-2 bg-gray-50 border border-brand-border rounded-lg text-[9px] font-bold text-brand-text-muted hover:bg-white transition-all uppercase tracking-widest">
                        + Add Custom Check
                      </button>
                   </div>
                 </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-grow flex flex-col items-center justify-center p-12 text-center opacity-50">
             <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <MessageSquare className="w-10 h-10 text-gray-300" />
             </div>
             <h3 className="text-xl font-bold text-brand-text-main mb-2">Secure Deal Room</h3>
             <p className="text-sm text-brand-text-muted max-w-sm">
               Choose a conversation from the sidebar to continue your investment discussion. All messages are private and encrypted.
             </p>
          </div>
        )}
      </div>
    </div>
  );
};
