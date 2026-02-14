"use client";

import { useState } from "react";

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export default function ChatPanel({
  messages,
  onSend,
}: {
  messages: ChatMessage[];
  onSend: (text: string) => void;
}) {
  const [text, setText] = useState("");

  return (
    <div className="h-full flex flex-col bg-white rounded-lg border">
      <div className="p-4 border-b">
        <h2 className="font-semibold">Chat</h2>
        <p className="text-xs text-gray-600">
          Type commands like: “Change my phone number to +1 …”
        </p>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <p className="text-sm text-gray-500">
            Start by pasting your resume or job description, or ask for changes.
          </p>
        ) : (
          messages.map((m, idx) => (
            <div
              key={idx}
              className={`max-w-[90%] rounded-lg px-3 py-2 text-sm ${
                m.role === "user"
                  ? "ml-auto bg-gray-900 text-white"
                  : "mr-auto bg-gray-100 text-gray-900"
              }`}
            >
              {m.content}
            </div>
          ))
        )}
      </div>

      <form
        className="p-3 border-t flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const v = text.trim();
          if (!v) return;
          onSend(v);
          setText("");
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask: update phone, tailor summary, rewrite bullets…"
          className="flex-1 border rounded-md px-3 py-2 text-sm outline-none text-black"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-md bg-gray-900 text-white text-sm"
        >
          Send
        </button>
      </form>
    </div>
  );
}
