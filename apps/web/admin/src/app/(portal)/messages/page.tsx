"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { DEMO_MESSAGES } from "@brightnest/shared/admin-demo-data";

interface MessageItem {
  id: string;
  sender: string;
  phone?: string;
  email?: string;
  channel: string;
  subject: string;
  preview: string;
  body?: string;
  time?: string;
  createdAt?: number;
  unread: boolean;
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<MessageItem[]>(DEMO_MESSAGES);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/staff/messages");
        if (!res.ok) return;
        const data = (await res.json()) as { messages?: MessageItem[] };
        if (active && data.messages && data.messages.length > 0) {
          setMessages([...data.messages, ...DEMO_MESSAGES]);
        }
      } catch {
        // Ignore if offline
      }
    }
    load();
    const timer = setInterval(load, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  async function markRead(id: string) {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, unread: false } : m))
    );
    await fetch("/api/staff/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    }).catch(() => {});
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-headline-lg text-navy-text">
            Messages Inbox
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Live contact form inquiries with direct Call and Email reply actions
          </p>
        </div>

        <Link
          href="/messages/templates"
          className="px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface font-label text-label-md text-button-blue hover:border-button-blue"
        >
          Message Templates
        </Link>
      </div>

      <div className="flex flex-col gap-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className="rounded-xl bg-light-surface border border-light-outline-variant p-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-4"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                {msg.unread && (
                  <span className="w-2 h-2 rounded-full bg-button-blue" />
                )}
                <h2 className="font-headline text-title-md text-navy-text">
                  {msg.sender}
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-soft-blue border border-light-outline-variant font-label text-label-sm text-button-blue">
                  {msg.channel}
                </span>
                {msg.time && (
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {msg.time}
                  </span>
                )}
              </div>
              <p className="font-label text-label-md text-navy-text mt-1">
                {msg.subject}
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {msg.body || msg.preview}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {msg.phone && (
                <a
                  href={`tel:${msg.phone.replace(/[^\d+]/g, "")}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-light-outline-variant bg-soft-blue/60 font-label text-label-sm text-navy-text hover:border-button-blue"
                >
                  <span className="material-symbols-outlined text-base text-button-blue">
                    call
                  </span>
                  <span>Call</span>
                </a>
              )}
              {msg.email && (
                <a
                  href={`mailto:${msg.email}?subject=${encodeURIComponent(
                    `Re: ${msg.subject}`
                  )}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-light-outline-variant bg-soft-blue/60 font-label text-label-sm text-navy-text hover:border-button-blue"
                >
                  <span className="material-symbols-outlined text-base text-button-blue">
                    mail
                  </span>
                  <span>Email</span>
                </a>
              )}
              {msg.unread && (
                <button
                  type="button"
                  onClick={() => markRead(msg.id)}
                  className="px-3 py-1.5 rounded-md bg-button-blue text-light-on-primary font-label text-label-sm cursor-pointer"
                >
                  Mark Read
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
