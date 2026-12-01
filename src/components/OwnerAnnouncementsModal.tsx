import React, { useState, useEffect } from 'react';
import { X, Plus, Pin, Trash2, Pencil } from 'lucide-react';
import { Announcement } from '../types/store';

interface OwnerAnnouncementsModalProps {
  isOpen: boolean;
  announcements: Announcement[];
  onClose: () => void;
  onSaveAnnouncement: (announcement: Announcement) => void;
  onDeleteAnnouncement: (id: string) => void;
  onTogglePin: (id: string) => void;
}

const LABEL_OPTIONS = [
  'Company News',
  'Product Launch',
  'Shipping Update',
  'Event',
  'Firmware Release',
];

export const OwnerAnnouncementsModal: React.FC<OwnerAnnouncementsModalProps> = ({
  isOpen,
  announcements,
  onClose,
  onSaveAnnouncement,
  onDeleteAnnouncement,
  onTogglePin,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [label, setLabel] = useState('Company News');
  const [pinned, setPinned] = useState(true);
  const [active, setActive] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setEditingId(null);
      setTitle('');
      setMessage('');
      setLabel('Company News');
      setPinned(true);
      setActive(true);
      setErrorMsg('');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const startEdit = (ann: Announcement) => {
    setEditingId(ann.id);
    setTitle(ann.title);
    setMessage(ann.message);
    setLabel(ann.label);
    setPinned(ann.pinned);
    setActive(ann.active);
    setErrorMsg('');
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setMessage('');
    setLabel('Company News');
    setPinned(true);
    setActive(true);
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      setErrorMsg('Headline and announcement message are required.');
      return;
    }

    const existing = editingId
      ? announcements.find((a) => a.id === editingId)
      : undefined;

    const item: Announcement = {
      id: existing?.id ?? `ann-${Date.now().toString(36)}`,
      title: title.trim(),
      message: message.trim(),
      label,
      date:
        existing?.date ??
        new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      pinned,
      active,
    };

    onSaveAnnouncement(item);
    resetForm();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0B0D11]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-announcements-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2
              id="owner-announcements-title"
              className="text-base font-semibold text-[#0B0D11] dark:text-white"
            >
              Company Announcements
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Publish company news and pin an announcement to the storefront banner
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close announcements manager"
            className="p-1.5 text-slate-400 hover:text-[#0B0D11] dark:hover:text-white rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left: Create / Edit Announcement Form */}
          <form onSubmit={handleSubmit} className="md:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {editingId ? 'Edit Announcement' : 'New Announcement'}
              </p>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs text-slate-500 hover:text-[#0B0D11] dark:hover:text-white cursor-pointer"
                >
                  Cancel edit
                </button>
              )}
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300"
              >
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Category Label
              </label>
              <select
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              >
                {LABEL_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Announcement Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="New Tokyo Flagship Showroom Opening"
                className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Message
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share details about product launches, company milestones, or shipping updates..."
                className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#0D9488]"
                />
                <span>Pin to top storefront banner</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#0D9488]"
                />
                <span>Visible on storefront</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-xs font-medium text-white bg-[#0B0D11] dark:bg-[#2CF6DC] dark:text-[#0B0D11] hover:bg-slate-800 dark:hover:bg-[#57f8e3] rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{editingId ? 'Save Announcement' : 'Post Announcement'}</span>
            </button>
          </form>

          {/* Right: Published Announcements List */}
          <div className="md:col-span-6 md:border-l md:border-slate-200 dark:md:border-slate-800 md:pl-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Posted Announcements ({announcements.length})
            </p>

            {announcements.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                No announcements posted yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {announcements.map((ann) => (
                  <li key={ann.id} className="py-3.5 first:pt-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>
                        {ann.label} · {ann.date}
                        {!ann.active && ' · Hidden'}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onTogglePin(ann.id)}
                          title={ann.pinned ? 'Pinned to top banner' : 'Pin to top banner'}
                          aria-label={ann.pinned ? 'Unpin announcement' : 'Pin announcement'}
                          className={`p-1 rounded transition-colors cursor-pointer ${
                            ann.pinned
                              ? 'text-[#0D9488] dark:text-[#2CF6DC]'
                              : 'text-slate-400 hover:text-[#0B0D11] dark:hover:text-white'
                          }`}
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(ann)}
                          aria-label={`Edit ${ann.title}`}
                          className="p-1 text-slate-400 hover:text-[#0B0D11] dark:hover:text-white rounded cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteAnnouncement(ann.id)}
                          aria-label={`Delete ${ann.title}`}
                          className="p-1 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-[#0B0D11] dark:text-white">
                      {ann.title}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {ann.message}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
