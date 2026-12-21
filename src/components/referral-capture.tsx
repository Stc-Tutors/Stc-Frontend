"use client";

import { useEffect } from "react";
import { rememberRef } from "@/lib/referral-capture";

// Mounted once in the root layout: picks up ?ref= from whatever page a shared link opened.
export default function ReferralCapture() {
  useEffect(() => {
    rememberRef(new URLSearchParams(window.location.search).get("ref"));
  }, []);
  return null;
}
