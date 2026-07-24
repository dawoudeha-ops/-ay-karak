import React from "react";
import { MessageCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";

export const WhatsAppFloat = () => {
  const { t, wa } = useApp();
  return (
    <a
      href={wa(t.whatsapp.orderMessage)}
      target="_blank"
      rel="noreferrer"
      data-testid="whatsapp-float"
      aria-label="WhatsApp"
      className="fixed bottom-6 end-6 z-40 w-14 h-14 rounded-full flex items-center justify-center bg-[#25D366] text-white wa-pulse hover:scale-110 transition-transform"
    >
      <MessageCircle size={26} />
    </a>
  );
};
