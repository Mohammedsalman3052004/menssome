import { messages } from "@/config/site";
import { whatsAppFor } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./Icons";

export default function WhatsAppFloat() {
  return (
    <a
      href={whatsAppFor(messages.floating)}
      target="_blank"
      rel="noopener noreferrer"
      className="wa-float"
      aria-label="Chat with Menssome on WhatsApp"
    >
      <WhatsAppIcon size={28} />
    </a>
  );
}
