import { branches, messages } from "@/config/site";
import { branchMapsUrl, branchTelHref } from "@/lib/branches";
import { whatsAppFor } from "@/lib/whatsapp";
import { PhoneIcon, PinIcon, WhatsAppIcon } from "./Icons";

type Props = { variant?: "compact" | "full" };

export default function BranchList({ variant = "full" }: Props) {
  return (
    <ul className={`branches branches--${variant}`}>
      {branches.map((b) => (
        <li key={b.id} className="branch">
          <h3 className="branch__name">{b.name}</h3>
          <p className="branch__area">{b.area}</p>
          <p className="branch__address">{b.isPlaceholder ? "Address coming soon" : b.address}</p>
          <p className="branch__hours">{b.hours ?? "Call or message us for timings"}</p>
          <div className="branch__actions">
            <a
              href={whatsAppFor(messages.branch, { branch: b.name }, b.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="branch__action"
            >
              <WhatsAppIcon size={16} />
              <span>WhatsApp</span>
            </a>
            <a href={branchTelHref(b)} className="branch__action">
              <PhoneIcon size={16} />
              <span>Call</span>
            </a>
            {b.isPlaceholder ? null : (
              <a href={branchMapsUrl(b)} target="_blank" rel="noopener noreferrer" className="branch__action">
                <PinIcon size={16} />
                <span>Directions</span>
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
