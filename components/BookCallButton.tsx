"use client";

import { getCalApi } from "@calcom/embed-react";
import { useEffect } from "react";

export default function BookCallButton({
  className,
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  useEffect(() => {
    (async function () {
      const cal = await getCalApi();
      cal("ui", {
        theme: "light",
        hideEventTypeDetails: false,
      });
    })();
  }, []);

  return (
    <button
      data-cal-link="matembo-dev-usjakh/project-discovery-call"
      data-cal-config='{"layout":"month_view"}'
      onClick={onClick}
      className={`min-h-11 ${className ?? ""}`}
    >
      Book a call
    </button>
  );
}
