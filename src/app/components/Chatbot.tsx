import { useState, useEffect, useRef } from 'react';
import { X, Send } from 'lucide-react';
import { Input } from '@/app/components/ui/input';
import { Button } from '@/app/components/ui/button';
import { ScrollArea } from '@/app/components/ui/scroll-area';
import { sendChatMessage, analyzeWorkload, getSmartSuggestions, type ChatMessage } from '@/lib/ai-service';

interface ChatbotProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

export function Chatbot({ isOpen, onClose }: ChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      text: 'Bonjour ! 👋 Je suis votre assistant intelligent LuxTrack. Je peux vous aider avec vos projets, livrables, analyser votre charge de travail et bien plus ! Comment puis-je vous aider ?',
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<ChatMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Ajouter au contexte de conversation
    const newHistory: ChatMessage[] = [
      ...conversationHistory,
      { role: 'user', content: inputValue }
    ];

    try {
      // Appeler le service IA
      const result = await sendChatMessage(inputValue, newHistory);
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: result.response,
        sender: 'bot',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);
      
      // Mettre à jour l'historique
      setConversationHistory([
        ...newHistory,
        { role: 'assistant', content: result.response }
      ]);
    } catch (error) {
      console.error('Erreur chatbot:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Désolé, je rencontre un problème technique. Veuillez réessayer.',
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  // Suggérer une analyse de charge
  const handleWorkloadAnalysis = async () => {
    const analysisMessage: Message = {
      id: Date.now().toString(),
      text: 'Analyser ma charge de travail',
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, analysisMessage]);
    setIsTyping(true);

    try {
      const result = await sendChatMessage('Analyser ma charge de travail', conversationHistory);
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: result.response,
        sender: 'bot',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setIsTyping(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-lg shadow-2xl flex flex-col z-50 border border-slate-200">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 rounded-t-lg flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center p-1.5">
            <img src="https://images.unsplash.com/photo-1633419461186-7d40a38105ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaW5pbWFsJTIwYWJzdHJhY3QlMjBsb2dvfGVufDF8fHx8MTc2ODQ5MzAxOXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" alt="Logo" className="w-full h-full object-cover rounded-full" />
          </div>
          <div>
            <h3 className="font-semibold">Assistant LuxTrack</h3>
            <p className="text-xs text-blue-100">En ligne</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} className="text-white hover:bg-blue-700">
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 p-4 space-y-4 overflow-y-auto bg-slate-50">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                message.sender === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-slate-900 border border-slate-200'
              }`}
            >
              <p className="text-sm">{message.text}</p>
              <p
                className={`text-xs mt-1 ${
                  message.sender === 'user' ? 'text-blue-100' : 'text-slate-500'
                }`}
              >
                {message.timestamp.toLocaleTimeString('fr-FR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Suggestions */}
      <div className="px-4 py-2 border-t border-slate-200 bg-white">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setInputValue("Quels sont mes projets en cours ?")}
            className="text-xs px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-700"
          >
            Mes projets
          </button>
          <button
            onClick={() => setInputValue("Comment uploader un fichier ?")}
            className="text-xs px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-700"
          >
            Upload
          </button>
          <button
            onClick={() => setInputValue("Livrables en retard")}
            className="text-xs px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-700"
          >
            Retards
          </button>
          <button
            onClick={handleWorkloadAnalysis}
            className="text-xs px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-700"
          >
            Analyser charge
          </button>
        </div>
      </div>

      {/* Input */}
      <div className="p-4 border-t border-slate-200 bg-white rounded-b-lg">
        <div className="flex space-x-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Posez votre question..."
            className="flex-1"
          />
          <Button onClick={handleSend} className="bg-blue-600 hover:bg-blue-700">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}