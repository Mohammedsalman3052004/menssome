import { siteConfig } from "@/config/site";

export default function AnnouncementBar() {
  return (
    <div className="announce">
      <p>{siteConfig.announcement}</p>
      <a href={`tel:${siteConfig.phoneHref}`} className="announce__phone">
        Call {siteConfig.phoneDisplay}
      </a>
    </div>
  );
}
