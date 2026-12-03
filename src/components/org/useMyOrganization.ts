"use client";

import { useCallback, useEffect, useState } from "react";
import { GetMyOrganizationAction } from "@/server/organization";
import type { MyOrganization } from "@/types/organization";

export function useMyOrganization() {
  const [data, setData] = useState<MyOrganization | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    const [res, err] = await GetMyOrganizationAction();
    if (res?.data) {
      setData(res.data);
      setError(null);
    } else setError(err || res?.message || "Could not load your organisation");
    setLoading(false);
  }, []);

  useEffect(() => {
    queueMicrotask(() => void reload());
  }, [reload]);

  return { data, error, loading, reload };
}
