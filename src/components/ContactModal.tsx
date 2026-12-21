import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Mail, MessageCircle, Phone, X } from 'lucide-react';

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
}

const EMAIL = 'wengzeyin@163.com';
const PHONE = '152 193 24045';
const WECHAT = 'wwwengzeyin';

export function ContactModal({ open, onClose }: ContactModalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setCopiedKey(null);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = value;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="联系我"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1118]/55 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-full max-w-[680px] grid-cols-1 gap-6 overflow-hidden rounded-[26px] bg-white p-6 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.36)] ring-1 ring-black/8 sm:grid-cols-[1fr_240px] sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭弹窗"
              className="absolute right-4 top-4 z-10 grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-[#f0f1f4] text-[#151619] transition hover:bg-[#e4e6ec]"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left Contact Details */}
            <div className="flex flex-col justify-between">
              <div>
                <div className="font-mono-tech flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.14em] text-[#275bff]">
                  <MessageCircle className="h-3.5 w-3.5" />
                  CONTACT · 1YIN
                </div>
                <h2 className="mt-2.5 text-[26px] font-bold tracking-[-0.04em] text-[#151619]">
                  联系我
                </h2>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#5c5f66]">
                  欢迎通过微信、电话或邮件与我交流。
                </p>

                <div className="mt-5 space-y-2.5">
                  <div className="flex items-center justify-between rounded-2xl border border-black/[0.08] bg-[#f7f8fa] px-4 py-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#71717a]">
                        <Mail className="h-3 w-3" />
                        <span>邮箱</span>
                      </div>
                      <a
                        href={`mailto:${EMAIL}`}
                        className="font-mono-tech mt-0.5 inline-flex items-center gap-1 text-[14.5px] font-semibold text-[#151619] hover:text-[#275bff]"
                      >
                        <span>{EMAIL}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('email', EMAIL)}
                      className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-[#52525b] ring-1 ring-black/8 transition hover:text-[#111214]"
                      aria-label="复制邮箱"
                    >
                      {copiedKey === 'email' ? (
                        <Check className="h-3.5 w-3.5 text-[#14b875]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between rounded-2xl border border-black/[0.08] bg-[#f7f8fa] px-4 py-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#71717a]">
                        <Phone className="h-3 w-3" />
                        <span>电话</span>
                      </div>
                      <div className="font-mono-tech mt-0.5 text-[14.5px] font-semibold text-[#151619]">
                        {PHONE}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('phone', '15219324045')}
                      className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-[#52525b] ring-1 ring-black/8 transition hover:text-[#111214]"
                      aria-label="复制电话"
                    >
                      {copiedKey === 'phone' ? (
                        <Check className="h-3.5 w-3.5 text-[#14b875]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between rounded-2xl border border-black/[0.08] bg-[#f7f8fa] px-4 py-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#71717a]">
                        <MessageCircle className="h-3 w-3" />
                        <span>微信</span>
                      </div>
                      <div className="font-mono-tech mt-0.5 text-[14.5px] font-semibold text-[#151619]">
                        {WECHAT}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('wechat', WECHAT)}
                      className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-[#52525b] ring-1 ring-black/8 transition hover:text-[#111214]"
                      aria-label="复制微信号"
                    >
                      {copiedKey === 'wechat' ? (
                        <Check className="h-3.5 w-3.5 text-[#14b875]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right WeChat QR Code Card */}
            <div className="flex flex-col items-center justify-center rounded-2xl border border-black/[0.07] bg-[#fafafa] p-4 text-center">
              <div className="overflow-hidden rounded-xl bg-white p-2 shadow-sm ring-1 ring-black/[0.05]">
                <img
                  src="assets/wechat-qr.jpg"
                  alt="翁泽吟微信二维码"
                  className="h-[196px] w-[196px] object-contain"
                />
              </div>
              <div className="mt-2.5 text-[12px] font-medium text-[#52525b]">
                微信扫一扫 · 添加好友
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
