import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  Send, 
  MessageSquare, 
  Sparkles, 
  MapPin, 
  ShieldCheck, 
  HelpCircle,
  Clock,
  Building2,
  ChevronLeft,
  User,
  ExternalLink
} from 'lucide-react';
import { api } from '../services/api';
import { Conversation, Message } from '../types';
import { useAuth } from '../context/AuthContext';
import { SafeImage } from '../components/SafeImage';
import { Logo } from '../components/Logo';

const QUICK_QUESTIONS = [
  'Is the electric shuttle to Triveni Sangam / Ramkund included?',
  'What is the recommended check-in time for Brahma Muhurta snan?',
  'Can we safely drop our luggage before check-in time?',
  'Is pure Sattvic breakfast available in the morning?'
];

export const MessagesPage: React.FC = () => {
  const { user, isAuthenticated, openAuthModal } = useAuth();
  const [searchParams] = useSearchParams();
  const targetPropertyId = searchParams.get('propertyId');
  const targetConvId = searchParams.get('convId');
  const roleParam = searchParams.get('role');

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [roleTab, setRoleTab] = useState<'all' | 'guest' | 'host'>('all');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadConversations() {
      if (!isAuthenticated) {
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      try {
        // If coming with propertyId, start/get conversation first
        if (targetPropertyId) {
          const startRes = await api.startConversation(targetPropertyId);
          if (startRes.success && startRes.conversation) {
            setActiveConversationId(startRes.conversation.id);
          }
        }

        const data = await api.getConversations();
        if (data.success && data.conversations) {
          setConversations(data.conversations);
          
          if (!activeConversationId) {
            if (targetConvId) {
              setActiveConversationId(targetConvId);
            } else if (data.conversations.length > 0) {
              setActiveConversationId(data.conversations[0].id);
            }
          }
        }
      } catch (err) {
        console.error('Failed to load conversations', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadConversations();
  }, [isAuthenticated, user, targetPropertyId, targetConvId]);

  // Load messages when active conversation changes
  useEffect(() => {
    if (!activeConversationId || !isAuthenticated) return;

    async function loadChat() {
      try {
        const data = await api.getMessages(activeConversationId!);
        if (data.success && data.messages) {
          setMessages(data.messages);
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadChat();
  }, [activeConversationId, isAuthenticated]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isAuthenticated) {
    return (
      <div id="messages-unauth-view" className="min-h-screen pb-20 lg:pb-12 bg-[#FCFAF7]">
        <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 text-center space-y-6">
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-8 sm:p-10 shadow-xs space-y-4">
            <Logo
              variant="stacked"
              className="h-20 w-auto object-contain mx-auto"
              alt="KumbhNivas Messages"
            />
            <h2 className="font-heading font-bold text-2xl text-[#1F2937]">Host Messages & Inquiries</h2>
            <p className="text-xs sm:text-sm text-[#78716C] max-w-sm mx-auto leading-relaxed">
              Log in to directly chat with Nashik hosts, coordinate Ramkund snan schedules, shuttle passes, and arrival directions.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                id="btn-messages-login"
                onClick={() => openAuthModal('login', 'Log in to view conversations and message hosts')}
                className="w-full sm:w-auto px-6 py-3 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold shadow-xs transition-transform active:scale-95 cursor-pointer"
              >
                Log in to KumbhNivas
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const activeConversation = conversations.find(c => c.id === activeConversationId) || conversations[0];

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || newMessage;
    if (!text.trim() || !activeConversation) return;

    setIsSending(true);
    try {
      const res = await api.sendMessage({
        conversationId: activeConversation.id,
        propertyId: activeConversation.propertyId,
        text: text.trim()
      });

      if (res.success && res.message) {
        setMessages(prev => [...prev, res.message]);
        if (!textToSend) setNewMessage('');

        // Update last message in list
        setConversations(prev =>
          prev.map(c =>
            c.id === activeConversation.id
              ? { ...c, lastMessage: text.trim(), lastMessageAt: 'Just now' }
              : c
          )
        );

        // Warm host automated response if guest asks something
        const isGuest = (user?.role !== 'host');
        if (isGuest) {
          setTimeout(() => {
            const autoReply: Message = {
              id: `msg-auto-${Date.now()}`,
              conversationId: activeConversation.id,
              senderId: activeConversation.hostId,
              senderName: activeConversation.hostName,
              senderRole: 'host',
              text: `Namaskar ji! Thank you for messaging. We have received your inquiry: "${text.trim()}". We look forward to hosting you in Nashik for the Kumbh! Har Har Gange 🙏`,
              createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              isRead: true
            };

            setMessages(curr => [...curr, autoReply]);
            setConversations(prev =>
              prev.map(c =>
                c.id === activeConversation.id
                  ? { ...c, lastMessage: autoReply.text, lastMessageAt: 'Just now' }
                  : c
              )
            );
          }, 1200);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  const filteredConversations = conversations.filter(c => {
    if (roleTab === 'guest') return c.guestId === user?.id;
    if (roleTab === 'host') return c.hostId === user?.id;
    return true;
  });

  return (
    <div id="messages-page" className="min-h-screen pb-20 lg:pb-8 bg-[#FCFAF7]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#1F2937]">Messages</h1>
            <p className="text-xs text-[#78716C]">
              Direct communication between pilgrims and Nashik hosts with property context.
            </p>
          </div>

          {(user?.role === 'host' || user?.isHost) && (
            <div className="flex items-center gap-1.5 p-1 bg-[#FAF6F0] rounded-2xl border border-[#EFE8DE] text-xs font-bold">
              <button
                onClick={() => setRoleTab('all')}
                className={`px-3 py-1 rounded-xl transition-colors cursor-pointer ${
                  roleTab === 'all' ? 'bg-[#C85A17] text-white' : 'text-[#57534E] hover:text-[#1F2937]'
                }`}
              >
                All Chats
              </button>
              <button
                onClick={() => setRoleTab('host')}
                className={`px-3 py-1 rounded-xl transition-colors cursor-pointer ${
                  roleTab === 'host' ? 'bg-[#C85A17] text-white' : 'text-[#57534E] hover:text-[#1F2937]'
                }`}
              >
                Hosting Inquiries
              </button>
              <button
                onClick={() => setRoleTab('guest')}
                className={`px-3 py-1 rounded-xl transition-colors cursor-pointer ${
                  roleTab === 'guest' ? 'bg-[#C85A17] text-white' : 'text-[#57534E] hover:text-[#1F2937]'
                }`}
              >
                My Stays
              </button>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="h-96 bg-white border border-[#EFE8DE] rounded-3xl animate-pulse" />
        ) : filteredConversations.length > 0 ? (
          <div className="bg-white border border-[#EFE8DE] rounded-3xl shadow-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
            
            {/* Left Column: Conversations List */}
            <div className="lg:col-span-4 border-r border-[#EFE8DE] flex flex-col">
              <div className="p-4 border-b border-[#F5EFE6] bg-[#FAF6F0] flex items-center justify-between">
                <h3 className="font-heading font-bold text-xs text-[#78716C] uppercase tracking-wider">
                  Conversations ({filteredConversations.length})
                </h3>
              </div>

              <div className="divide-y divide-[#F5EFE6] overflow-y-auto flex-1 max-h-[500px]">
                {filteredConversations.map((conv) => {
                  const isSelected = activeConversation?.id === conv.id;
                  const otherPartyName = user?.id === conv.hostId ? conv.guestName : conv.hostName;
                  const otherPartyAvatar = user?.id === conv.hostId ? conv.guestAvatar : conv.hostAvatar;

                  return (
                    <button
                      key={conv.id}
                      onClick={() => setActiveConversationId(conv.id)}
                      className={`w-full p-4 text-left flex items-start gap-3 transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#FAF3EA]' : 'hover:bg-[#FAF6F0]'
                      }`}
                    >
                      <div className="relative shrink-0">
                        <img
                          src={otherPartyAvatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'}
                          alt={otherPartyName}
                          className="w-10 h-10 rounded-full object-cover border border-[#EFE8DE]"
                          referrerPolicy="no-referrer"
                        />
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#15803D] ring-2 ring-white" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="font-heading font-bold text-xs text-[#1F2937] truncate">{otherPartyName}</h4>
                          <span className="text-[10px] text-[#78716C]">{conv.lastMessageAt}</span>
                        </div>
                        <p className="text-[11px] font-semibold text-[#C85A17] truncate mt-0.5">{conv.propertyTitle}</p>
                        <p className="text-xs text-[#78716C] truncate mt-0.5">{conv.lastMessage}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Chat Window */}
            {activeConversation ? (
              <div className="lg:col-span-8 flex flex-col justify-between bg-white">
                
                {/* Chat Top Banner with Property Context */}
                <div className="p-4 border-b border-[#EFE8DE] flex items-center justify-between bg-[#FAF6F0]">
                  <div className="flex items-center gap-3">
                    <img
                      src={activeConversation.hostAvatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'}
                      alt={activeConversation.hostName}
                      className="w-10 h-10 rounded-full object-cover border border-[#EFE8DE]"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-heading font-bold text-sm text-[#1F2937]">
                          {user?.id === activeConversation.hostId ? activeConversation.guestName : activeConversation.hostName}
                        </h3>
                        <span className="text-[9px] px-2 py-0.5 bg-[#DCFCE7] text-[#15803D] rounded-full font-bold">
                          {user?.id === activeConversation.hostId ? 'Guest Devotee' : 'Verified Host'}
                        </span>
                      </div>
                      <p className="text-xs text-[#78716C] flex items-center gap-1">
                        <span>{activeConversation.propertyTitle}</span>
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/stay/${activeConversation.propertyId}`}
                    className="px-3 py-1.5 rounded-full bg-white border border-[#EFE8DE] text-xs font-bold text-[#C85A17] hover:bg-[#FAF3EA] flex items-center gap-1 shrink-0"
                  >
                    <span>View Stay</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>

                {/* Messages Stream */}
                <div className="p-4 sm:p-6 space-y-4 overflow-y-auto max-h-[380px] flex-1 bg-[#FCFAF7]">
                  {messages.map((msg) => {
                    const isMe = user ? (msg.senderId === user.id) : (msg.senderRole === 'guest');
                    return (
                      <div
                        key={msg.id}
                        className={`flex gap-2.5 max-w-[85%] ${isMe ? 'ml-auto flex-row-reverse' : ''}`}
                      >
                        <div
                          className={`p-3.5 rounded-2xl text-xs space-y-1 ${
                            isMe
                              ? 'bg-[#C85A17] text-white rounded-br-xs'
                              : 'bg-white border border-[#EFE8DE] text-[#1F2937] rounded-bl-xs shadow-2xs'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3 text-[10px] opacity-80 pb-0.5">
                            <span className="font-bold">{msg.senderName}</span>
                            <span className="uppercase text-[9px] font-semibold">{msg.senderRole}</span>
                          </div>
                          <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                          <span
                            className={`text-[9px] block text-right ${
                              isMe ? 'text-white/80' : 'text-[#78716C]'
                            }`}
                          >
                            {msg.createdAt}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick Pilgrimage Prompt Chips */}
                <div className="px-4 py-2 bg-[#FAF6F0] border-t border-[#EFE8DE] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <HelpCircle className="w-3.5 h-3.5 text-[#C85A17] shrink-0" />
                  {QUICK_QUESTIONS.map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(q)}
                      className="px-3 py-1 bg-white border border-[#E7DFC6] hover:border-[#C85A17] text-[11px] text-[#57534E] rounded-full whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                {/* Message Input Box */}
                <div className="p-3 sm:p-4 border-t border-[#EFE8DE] bg-white">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendMessage();
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message about this stay..."
                      className="flex-1 p-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none font-medium focus:bg-white focus:border-[#C85A17]"
                    />
                    <button
                      type="submit"
                      disabled={!newMessage.trim() || isSending}
                      className="p-2.5 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-xl disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>

              </div>
            ) : (
              <div className="lg:col-span-8 flex items-center justify-center p-12 text-center text-xs text-[#78716C]">
                Select a message thread to start communicating.
              </div>
            )}

          </div>
        ) : (
          <div className="text-center py-20 bg-white border border-[#EFE8DE] rounded-3xl p-8 max-w-md mx-auto space-y-3">
            <MessageSquare className="w-12 h-12 text-[#E7DFC6] mx-auto" />
            <h3 className="font-heading font-bold text-base text-[#1F2937]">No messages yet</h3>
            <p className="text-xs text-[#78716C]">
              When you book a stay or contact a host, your conversations will be stored here.
            </p>
          </div>
        )}

      </div>
    </div>
  );
};
