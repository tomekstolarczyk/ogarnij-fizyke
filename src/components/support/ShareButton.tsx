"use client";

import { useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { siteUrl } from "@/data/site";

// On phones opens the system's own "share" menu (Messenger, Instagram...),
// elsewhere copies the address
export default function ShareButton() {
  const [isCopied, setIsCopied] = useState(false);

  async function share() {
    if (navigator.share) {
      // Closing the menu without choosing anything counts as an error; ignore it
      await navigator.share({ title: "Ogarnij Fizykę", text: "Darmowy kurs fizyki do matury", url: siteUrl }).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(siteUrl);
    setIsCopied(true);
  }

  return (
    <button type="button" onClick={share} aria-live="polite" className={buttonClass("secondary", "lg")}>
      {isCopied ? "Skopiowane" : "Wyślij link"}
    </button>
  );
}
