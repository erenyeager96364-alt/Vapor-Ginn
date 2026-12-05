import React, { useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  ExternalLink,
  Headset,
  Mail,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { ACCENT_PRESETS } from '../data/storeConfig';
import {
  buildSupportMailtoHref,
  initializeCustomerSupportThread,
  markThreadEmailAlertSent,
  sendCustomerSupportReply,
  sendSupportAlertViaGmail,
  subscribeCustomerSupportMessages,
  SUPPORT_ALERT_EMAIL,
  SUPPORT_COPY,
} from '../firebase';
import { AccentPresetId, SupportMessage, SupportThread } from '../types/store';
import { soundEngine } from '../utils/soundEngine';

interface CustomerSupportDrawerProps {
  isOpen: boolean;
  user: User | null;
  brandName: string;
  accentPreset: AccentPresetId;
  onClose: () => void;
  onNotifyToast?: (message: string) => void;
}

interface PendingEmailPrompt {
  customerName: string;
  customerEmail: string;
  customerMessage: string;
  status: 'confirm' | 'sending' | 'sent' | 'error';
  errorText?: string;
}

export const CustomerSupportDrawer: React.FC<CustomerSupportDrawerProps> = ({
  isOpen,
  user,
  brandName,
  accentPreset,
  onClose,
  onNotifyToast,
}) => {
  const [thread, setThread] = useState<SupportThread | null>(null);
  const [draft, setDraft] = useState('');
  const [isTypingBot, setIsTypingBot] = useState(false);
  const [isSendingMsg, setIsSendingMsg] = useState(false);
  const [emailPrompt, setEmailPrompt] = useState<PendingEmailPrompt | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const typingTimerRef = useRef<number | null>(null);
  const accent = ACCENT_PRESETS[accentPreset];

  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setThread(null);
    setDraft('');
    setEmailPrompt(null);
  }, [user?.uid]);

  useEffect(() => {
    if (!isOpen || !user) return;

    let active = true;
    const unsub = subscribeCustomerSupportMessages(user.uid, (nextThread) => {
      if (active) setThread(nextThread);
    });

    // Ensure welcome greeting exists; show a subtle typing indicator if brand-new
    setIsTypingBot(true);
    void initializeCustomerSupportThread(user).finally(() => {
      if (!active) return;
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
      typingTimerRef.current = window.setTimeout(() => {
        if (active) setIsTypingBot(false);
      }, 360);
    });

    window.setTimeout(() => inputRef.current?.focus(), 140);

    return () => {
      active = false;
      unsub();
    };
  }, [isOpen, user]);

  useEffect(() => {
    if (!isOpen) {
      setEmailPrompt((prev) => (prev?.status === 'sent' ? null : prev));
      return;
    }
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
  }, [isOpen, thread?.messages.length, isTypingBot, emailPrompt?.status]);

  const messages: SupportMessage[] = thread?.messages ?? [];

  const shouldSendAutoSyncReply = (currentMsgs: SupportMessage[]): boolean => {
    if (currentMsgs.length === 0) return true;
    // Trigger refined sync message if no sync reply has been sent since the last owner message
    let lastOwnerIdx = -1;
    let lastSyncIdx = -1;
    currentMsgs.forEach((m, i) => {
      if (m.senderRole === 'owner') lastOwnerIdx = i;
      if (m.senderRole === 'bot' && m.text === SUPPORT_COPY.SYNC_AUTO_REPLY) {
        lastSyncIdx = i;
      }
    });
    return lastSyncIdx <= lastOwnerIdx;
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || isSendingMsg) return;
    const trimmed = draft.trim();
    if (!trimmed) return;

    soundEngine.playMessageSent();
    setDraft('');
    setIsSendingMsg(true);
    const includeAutoReply = shouldSendAutoSyncReply(messages);

    if (includeAutoReply) {
      setIsTypingBot(true);
    }

    try {
      await new Promise((resolve) => window.setTimeout(resolve, includeAutoReply ? 420 : 80));
      await sendCustomerSupportReply({
        user,
        text: trimmed,
        includeAutoSyncReply: includeAutoReply,
      });

      if (includeAutoReply) {
        const customerName =
          user.displayName || user.email?.split('@')[0] || 'Customer';
        const customerEmail = user.email || 'customer@vaporginn.com';
        setEmailPrompt({
          customerName,
          customerEmail,
          customerMessage: trimmed,
          status: 'confirm',
        });
      }
    } finally {
      setIsTypingBot(false);
      setIsSendingMsg(false);
    }
  };

  const handleConfirmSendGmail = async () => {
    if (!emailPrompt || !user) return;
    setEmailPrompt((prev) => (prev ? { ...prev, status: 'sending', errorText: undefined } : null));

    try {
      await sendSupportAlertViaGmail({
        customerName: emailPrompt.customerName,
        customerEmail: emailPrompt.customerEmail,
        customerMessage: emailPrompt.customerMessage,
      });
      await markThreadEmailAlertSent(user.uid);
      setEmailPrompt((prev) => (prev ? { ...prev, status: 'sent' } : null));
      soundEngine.playSuccess();
      onNotifyToast?.(`Support alert sent to ${SUPPORT_ALERT_EMAIL}`);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not send Gmail alert automatically.';
      setEmailPrompt((prev) =>
        prev
          ? {
              ...prev,
              status: 'error',
              errorText: msg,
            }
          : null
      );
    }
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

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-[#0B0D11]/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Customer Support Chat"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="w-full max-w-md bg-white dark:bg-[#14171F] h-full flex flex-col border-l border-slate-200 dark:border-slate-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-white dark:bg-[#14171F]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#0B0D11] dark:bg-[#2CF6DC] text-white dark:text-[#0B0D11] flex items-center justify-center shrink-0">
                  <Headset className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-[#0B0D11] dark:text-white truncate">
                      {brandName} Support
                    </h2>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0D9488] dark:text-[#2CF6DC]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2CF6DC] animate-pulse" />
                      Online
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Direct assistance &amp; employee sync
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close customer support"
                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-[#0B0D11] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Conversation Transcript */}
            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-3.5 bg-[#FAFAFA] dark:bg-[#0B0D11]">
              {messages.map((msg) => {
                const isCustomer = msg.senderRole === 'customer';
                const isOwnerReply = msg.senderRole === 'owner';

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-1.5 mb-1 px-1 text-[11px] text-slate-500 dark:text-slate-400">
                      {!isCustomer && (
                        <Sparkles
                          className={`w-3 h-3 ${
                            isOwnerReply
                              ? 'text-[#0D9488] dark:text-[#2CF6DC]'
                              : 'text-slate-400'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                      <span className="font-medium">
                        {isCustomer ? 'You' : msg.senderName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatTime(msg.createdAtIso)}
                      </span>
                    </div>

                    <div
                      className={`max-w-[85%] px-3.5 py-2.5 rounded-xl text-sm leading-relaxed ${
                        isCustomer
                          ? `${accent.bgClass} text-white rounded-br-xs`
                          : isOwnerReply
                          ? 'bg-white dark:bg-[#14171F] border-2 border-[#0D9488] dark:border-[#2CF6DC] text-[#0B0D11] dark:text-white rounded-bl-xs shadow-xs'
                          : 'bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-800 text-[#0B0D11] dark:text-white rounded-bl-xs'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </motion.div>
                );
              })}

              {/* Typing Indicator */}
              <AnimatePresence>
                {isTypingBot && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="flex flex-col items-start"
                  >
                    <div className="px-3.5 py-2.5 rounded-xl rounded-bl-xs bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-800 flex items-center gap-1.5">
                      {[0, 1, 2].map((dot) => (
                        <motion.span
                          key={dot}
                          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                          transition={{
                            duration: 0.7,
                            repeat: Infinity,
                            delay: dot * 0.14,
                          }}
                          className="w-1.5 h-1.5 rounded-full bg-[#0D9488] dark:bg-[#2CF6DC]"
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Explicit User Confirmation Card Before Sending Gmail Alert */}
              <AnimatePresence>
                {emailPrompt && (
                  <motion.div
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                    className="p-4 rounded-xl bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-700 shadow-sm space-y-3"
                  >
                    {emailPrompt.status === 'sent' ? (
                      <div className="flex items-start gap-2.5 text-xs">
                        <CheckCircle2
                          className="w-4 h-4 text-[#0D9488] dark:text-[#2CF6DC] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#0B0D11] dark:text-white">
                            Support Email Dispatched
                          </p>
                          <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                            Notified{' '}
                            <span className="font-mono text-[11px]">
                              {SUPPORT_ALERT_EMAIL}
                            </span>{' '}
                            that you need help and to check Customer Messages.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-[#0D9488]/10 dark:bg-[#2CF6DC]/15 text-[#0D9488] dark:text-[#2CF6DC] flex items-center justify-center shrink-0">
                            <Mail className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#0B0D11] dark:text-white">
                              Email Support Desk ({SUPPORT_ALERT_EMAIL})?
                            </p>
                            <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                              Confirm to send an email alert via Gmail letting our team know a customer needs assistance and to reply in the app.
                            </p>
                          </div>
                        </div>

                        {emailPrompt.status === 'error' && (
                          <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-[11px] text-red-700 dark:text-red-300 space-y-2">
                            <p>{emailPrompt.errorText}</p>
                            <a
                              href={buildSupportMailtoHref(
                                emailPrompt.customerName,
                                emailPrompt.customerEmail,
                                emailPrompt.customerMessage
                              )}
                              className="inline-flex items-center gap-1 font-medium underline"
                            >
                              <span>Send with your email app instead</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEmailPrompt(null)}
                            disabled={emailPrompt.status === 'sending'}
                            className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-white rounded-lg cursor-pointer"
                          >
                            Skip Email
                          </button>
                          <button
                            type="button"
                            onClick={handleConfirmSendGmail}
                            disabled={emailPrompt.status === 'sending'}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white ${accent.bgClass} ${accent.hoverBgClass} rounded-lg transition-colors cursor-pointer disabled:opacity-60`}
                          >
                            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {emailPrompt.status === 'sending'
                                ? 'Sending...'
                                : 'Confirm & Send Alert'}
                            </span>
                          </button>
                        </div>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <div ref={bottomRef} />
            </div>

            {/* Message Input */}
            <form
              onSubmit={handleSendMessage}
              className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#14171F] flex items-center gap-2.5"
            >
              <label htmlFor="support-chat-input" className="sr-only">
                Type your support message
              </label>
              <input
                ref={inputRef}
                id="support-chat-input"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Describe how we can help..."
                maxLength={1800}
                className={`flex-1 px-3.5 py-2.5 text-sm bg-[#FAFAFA] dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 ${accent.ringClass}`}
              />
              <motion.button
                whileTap={{ scale: 0.94 }}
                type="submit"
                disabled={!draft.trim() || isSendingMsg}
                aria-label="Send support message"
                className={`inline-flex items-center justify-center w-10 h-10 text-white ${accent.bgClass} ${accent.hoverBgClass} rounded-lg transition-colors shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed`}
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </motion.button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
