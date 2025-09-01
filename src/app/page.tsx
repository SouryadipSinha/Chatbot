"use client"
import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion } from "framer-motion";
import { SendHorizonal } from "lucide-react";
import axios from "axios";

interface Message {
  id: number;
  role: "user" | "model";
  content: string;
}

const ChatbotUI: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>("");

  const handleSend = () => {
    if (!input.trim()) return;

    const newUserMessage: Message = {
      id: Date.now(),
      role: "user",
      content: input.trim(),
    };

    setInput("");

    const msgId = Date.now() + 1;

    const botReply: Message = {
      id: msgId,
      role: "model",
      content: "Typing..."
    };
    
    const geminiMessages = messages.map((msg) => (
        {
          role: msg.role,
          parts: [
            {
              "text": msg.content
            }
          ]
        }
      ));

      setMessages((prev) => [...prev, newUserMessage]);
    
    setTimeout(() => {
      
      geminiMessages.push({
        role: "user",
        parts: [
          {
            "text": input
          }
        ]
      });

      setMessages((prev) => [...prev, botReply]);

      axios.post("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyDX31fzLu5HJdD87jDS87uo8BazMYZzvY8", {contents: geminiMessages})
        .then((res) => {
          // console.log(res.data.candidates[0].content.parts[0].text);
          
              setMessages((prev) =>
                prev.map((message) =>
                  message.id === msgId
                    ? { ...message, content:  res.data.candidates[0].content.parts[0].text}
                    : message
                )
              );
        })
        .catch((err) => console.error(err));
    }, 800);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl flex flex-col h-[80vh]">
        <div className="p-4 border-b text-xl font-semibold text-center">
          My Chatbot
        </div>
        <CardContent className="flex-1 p-4 overflow-hidden">
          <ScrollArea className="h-full w-full pr-2">
            <div className="flex flex-col space-y-4">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`rounded-xl p-3 max-w-[75%] text-sm whitespace-pre-line ${
                    msg.role === "user"
                      ? "ml-auto bg-blue-500 text-white"
                      : "mr-auto bg-gray-200"
                  }`}
                >
                  {msg.content}
                </motion.div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
        <div className="flex items-center gap-2 p-4 border-t">
          <Input
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            className="flex-1"
          />
          <Button onClick={handleSend} variant="default" size="icon">
            <SendHorizonal className="h-4 w-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default ChatbotUI;
