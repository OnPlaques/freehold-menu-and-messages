import { business } from "../../content/business";
import { whatsappUrl } from "../../content/rules";

// In-app browsers and strict popup blockers refuse new tabs; open WhatsApp in this tab instead.
export function openWhatsApp(message: string) {
  const url = whatsappUrl(business.whatsapp, message);
  const tab = window.open(url, "_blank");
  if (tab) tab.opener = null;
  else window.location.assign(url);
}
