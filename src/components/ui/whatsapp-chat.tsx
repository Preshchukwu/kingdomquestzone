import { MessageCircle } from "lucide-react";

import { cn } from "@/lib/cn";
import { GENERAL_CHAT_TEXT, whatsappLink } from "@/lib/whatsapp";

/** "Chat with us on WhatsApp": opens a chat with a short greeting already typed. */
export function WhatsAppChatLink({
  className,
  label = "Chat with us on WhatsApp",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <a
      href={whatsappLink(GENERAL_CHAT_TEXT)}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex min-h-12 items-center gap-2.5 rounded-pill px-5 font-brand font-semibold transition-transform hover:-translate-y-0.5 motion-reduce:transition-none",
        className,
      )}
    >
      <MessageCircle className="size-5 shrink-0" aria-hidden />
      {label}
    </a>
  );
}
