import React, { useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  CheckCheck,
  Mail,
  MessageSquareText,
  Send,
  X,
} from 'lucide-react';
import { ACCENT_PRESETS } from '../data/storeConfig';
import {
  sendOwnerSupportReply,
  subscribeOwnerSelectedThreadMessages,
  subscribeOwnerSupportThreads,
  updateSupportThreadStatus,
} from '../firebase';
import { AccentPresetId, SupportMessage, SupportThread } from '../types/store';

interface OwnerMessagesModalProps {
  isOpen: boolean;
  currentUser: User | null;
  accentPreset: AccentPresetId;
  onClose: () => void;
  onNotifyToast?: (message: string) => void;
}

export const OwnerMessagesModal: React.FC<OwnerMessagesModalProps> = ({
  isOpen,
  currentUser,
  accentPreset,
  onClose,
  onNotifyToast,
}) => {
  const [threads, setThreads] = useState<SupportThread[]>([]);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [activeMessages, setActiveMessages] = useState<SupportMessage[]>([]);
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const accent = ACCENT_PRESETS[accentPreset];

  useEffect(() => {
    if (!isOpen) return;
    const unsub = subscribeOwnerSupportThreads(currentUser, (list) => {
      setThreads(list);
      setSelectedThreadId((prev) => {
        if (prev && list.some((t) => t.id === prev)) return prev;
        return list[0]?.id ?? null;
      });
    });
    return unsub;
  }, [isOpen, currentUser]);

  useEffect(() => {
    if (!isOpen) return;
    const unsub = subscribeOwnerSelectedThreadMessages(
      selectedThreadId,
      currentUser,
      (msgs) => setActiveMessages(msgs)
    );
    return unsub;
  }, [isOpen, selectedThreadId, currentUser]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, activeMessages.length, selectedThreadId]);

  const selectedThread =
    threads.find((t) => t.id === selectedThreadId) ?? null;

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread || isSending) return;
    const trimmed = replyText.trim();
    if (!trimmed) return;

    setReplyText('');
    setIsSending(true);
    try {
      await sendOwnerSupportReply({
        thread: selectedThread,
        text: trimmed,
        user: currentUser,
      });
      onNotifyToast?.(`Replied to ${selectedThread.customerName}`);
    } finally {
      setIsSending(false);
    }
  };

  const handleToggleResolve = async () => {
    if (!selectedThread) return;
    const nextStatus =
      selectedThread.status === 'resolved' ? 'replied' : 'resolved';
    await updateSupportThreadStatus({
      thread: selectedThread,
      status: nextStatus,
      user: currentUser,
    });
    onNotifyToast?.(
      nextStatus === 'resolved' ? 'Ticket marked resolved' : 'Ticket reopened'
    );
  };

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  const statusLabel = (status: SupportThread['status']) => {
    switch (status) {
      case 'waiting':
        return 'Needs Reply';
      case 'replied':
        return 'Replied';
      case 'resolved':
        return 'Resolved';
      default:
        return 'Open';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0B0D11]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="owner-messages-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="w-full max-w-4xl h-[82vh] max-h-[680px] bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#0B0D11] dark:bg-[#2CF6DC] text-white dark:text-[#0B0D11] flex items-center justify-center shrink-0">
                  <MessageSquareText className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="owner-messages-title"
                    className="text-base font-bold text-[#0B0D11] dark:text-white"
                  >
                    Customer Messages
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Read support requests and reply directly to customers
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close customer messages"
                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-[#0B0D11] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body: Split Inbox */}
            {threads.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-[#0B0D11] border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 mb-3">
                  <MessageSquareText className="w-5 h-5" aria-hidden="true" />
                </div>
                <p className="text-sm font-semibold text-[#0B0D11] dark:text-white">
                  No customer messages yet
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                  When customers open Customer Support and send a question, their conversations appear here for you to reply.
                </p>
              </div>
            ) : (
              <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12">
                {/* Thread List */}
                <aside
                  className={`md:col-span-4 border-r border-slate-200 dark:border-slate-800 overflow-y-auto bg-[#FAFAFA] dark:bg-[#0B0D11] ${
                    selectedThread ? 'hidden md:block' : 'block'
                  }`}
                >
                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {threads.map((t) => {
                      const isSelected = t.id === selectedThreadId;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSelectedThreadId(t.id)}
                          className={`w-full text-left p-4 transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-white dark:bg-[#14171F] border-l-2 border-[#0D9488] dark:border-[#2CF6DC]'
                              : 'hover:bg-white/70 dark:hover:bg-[#14171F]/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#0B0D11] dark:text-white truncate">
                              {t.customerName}
                            </span>
                            {t.needsReply && (
                              <span className="w-2 h-2 rounded-full bg-[#0D9488] dark:bg-[#2CF6DC] shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {t.customerEmail}
                          </p>
                          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-1">
                            {t.lastMessagePreview}
                          </p>
                          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                            <span
                              className={
                                t.status === 'waiting'
                                  ? 'font-medium text-amber-600 dark:text-amber-400'
                                  : t.status === 'replied'
                                  ? 'font-medium text-[#0D9488] dark:text-[#2CF6DC]'
                                  : ''
                              }
                            >
                              {statusLabel(t.status)}
                            </span>
                            <span className="font-mono tabular-nums">
                              {formatTime(t.updatedAtIso)}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </aside>

                {/* Conversation View */}
                <div
                  className={`md:col-span-8 flex flex-col min-h-0 bg-white dark:bg-[#14171F] ${
                    selectedThread ? 'flex' : 'hidden md:flex'
                  }`}
                >
                  {selectedThread ? (
                    <>
                      <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <button
                            type="button"
                            onClick={() => setSelectedThreadId(null)}
                            aria-label="Back to customer list"
                            className="md:hidden p-1.5 text-slate-500 hover:text-[#0B0D11] dark:hover:text-white rounded-md cursor-pointer"
                          >
                            <ArrowLeft className="w-4 h-4" />
                          </button>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#0B0D11] dark:text-white truncate">
                              {selectedThread.customerName}
                            </p>
                            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                              <span className="truncate">{selectedThread.customerEmail}</span>
                              {selectedThread.emailAlertSent && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="inline-flex items-center gap-1 text-[#0D9488] dark:text-[#2CF6DC] shrink-0">
                                    <Mail className="w-3 h-3" aria-hidden="true" />
                                    Email notified
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleToggleResolve}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {selectedThread.status === 'resolved'
                              ? 'Reopen'
                              : 'Mark Resolved'}
                          </span>
                        </button>
                      </div>

                      <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#FAFAFA] dark:bg-[#0B0D11]">
                        {activeMessages.map((msg) => {
                          const isOwner = msg.senderRole === 'owner';
                          const isBot = msg.senderRole === 'bot';
                          return (
                            <motion.div
                              key={msg.id}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              className={`flex flex-col ${
                                isOwner ? 'items-end' : 'items-start'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 mb-1 px-1 text-[11px] text-slate-500 dark:text-slate-400">
                                <span className="font-medium">
                                  {isOwner ? 'You (Owner)' : msg.senderName}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  {formatTime(msg.createdAtIso)}
                                </span>
                              </div>
                              <div
                                className={`max-w-[82%] px-3.5 py-2.5 rounded-xl text-sm leading-relaxed ${
                                  isOwner
                                    ? `${accent.bgClass} text-white rounded-br-xs`
                                    : isBot
                                    ? 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-xs italic rounded-bl-xs'
                                    : 'bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-800 text-[#0B0D11] dark:text-white rounded-bl-xs'
                                }`}
                              >
                                {msg.text}
                              </div>
                            </motion.div>
                          );
                        })}
                        <div ref={bottomRef} />
                      </div>

                      <form
                        onSubmit={handleSendReply}
                        className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2.5"
                      >
                        <label htmlFor="owner-reply-input" className="sr-only">
                          Reply to customer
                        </label>
                        <input
                          id="owner-reply-input"
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder={`Reply to ${selectedThread.customerName}...`}
                          maxLength={1800}
                          className={`flex-1 px-3.5 py-2.5 text-sm bg-[#FAFAFA] dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 ${accent.ringClass}`}
                        />
                        <motion.button
                          whileTap={{ scale: 0.94 }}
                          type="submit"
                          disabled={!replyText.trim() || isSending}
                          className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-white ${accent.bgClass} ${accent.hoverBgClass} rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed`}
                        >
                          <Send className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Send Reply</span>
                        </motion.button>
                      </form>
                    </>
                  ) : (
                    <div className="flex-1 flex items-center justify-center p-6 text-xs text-slate-500">
                      Select a customer conversation to reply.
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
