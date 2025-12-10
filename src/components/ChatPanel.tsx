import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import type { DatasetSummary, ChatMessage, BusinessMetrics } from '../types';

interface ChatPanelProps {
    isChatEnabled: boolean;
    datasetSummary: DatasetSummary | null;
    businessMetrics: BusinessMetrics | null;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ isChatEnabled, datasetSummary, businessMetrics }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: '1', role: 'agent', text: 'Hello! Upload a sales CSV, and I can help you analyze your business performance.', timestamp: new Date() }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMessage: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            text: input,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const contextData = {
                summary: datasetSummary,
                business_metrics: businessMetrics
            };

            const response = await fetch('http://localhost:8000/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: input,
                    context: datasetSummary ? JSON.stringify(contextData) : ""
                })
            });

            const data = await response.json();

            const agentMessage: ChatMessage = {
                id: (Date.now() + 1).toString(),
                role: 'agent',
                text: data.response,
                timestamp: new Date()
            };

            setMessages(prev => [...prev, agentMessage]);
        } catch (error) {
            console.error('Chat error:', error);
            const errorMessage: ChatMessage = {
                id: (Date.now() + 1).toString(),
                role: 'agent',
                text: "Sorry, I encountered an error connecting to the AI agent.",
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="panel chat-panel">
            <div className="panel-header" style={{ padding: '1.5rem 1.5rem 0.5rem', borderBottom: '1px solid var(--panel-border)' }}>
                <h2>AI Analyst</h2>
            </div>

            <div className="chat-window">
                {messages.map((msg) => (
                    <div key={msg.id} className={`message ${msg.role}`}>
                        <div className="message-bubble">
                            {msg.role === 'agent' ? (
                                <div className="markdown-content">
                                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                                </div>
                            ) : (
                                msg.text
                            )}
                        </div>
                        <span style={{ fontSize: '0.7rem', opacity: 0.5, marginTop: '4px', alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </div>
                ))}
                {isLoading && (
                    <div className="message agent">
                        <div className="message-bubble" style={{ fontStyle: 'italic', opacity: 0.7 }}>
                            Analyzing data...
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="input-area">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={isChatEnabled ? "Ask about your data..." : "Upload data to start."}
                    disabled={!isChatEnabled || isLoading}
                />
                <button
                    onClick={handleSend}
                    disabled={!isChatEnabled || isLoading || !input.trim()}
                >
                    Send
                </button>
            </div>
        </div>
    );
};

export default ChatPanel;
