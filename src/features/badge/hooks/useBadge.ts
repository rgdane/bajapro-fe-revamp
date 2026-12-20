"use client";

import { useCallback, useEffect, useState } from "react";
import { badgeServices } from "../services/badgeServices";
import type { Badge, BadgeFormValues } from "../types/badgeTypes";

function toErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export function useBadge() {
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBadges = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await badgeServices.getBadges();
      setBadges(res.data ?? []);
      return res.data ?? [];
    } catch (err) {
      setError(toErrorMessage(err, "Gagal memuat data badge"));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void (async () => {
      await fetchBadges();
    })();
  }, [fetchBadges]);

  const createBadge = useCallback(
    async (data: BadgeFormValues) => {
      const res = await badgeServices.createBadge(data);
      await fetchBadges();
      return res.data;
    },
    [fetchBadges],
  );

  const updateBadge = useCallback(
    async (id: number, data: Partial<BadgeFormValues>) => {
      const res = await badgeServices.updateBadge(id, data);
      await fetchBadges();
      return res.data;
    },
    [fetchBadges],
  );

  const deleteBadge = useCallback(
    async (id: number) => {
      await badgeServices.deleteBadge(id);
      await fetchBadges();
    },
    [fetchBadges],
  );

  return { badges, loading, error, fetchBadges, createBadge, updateBadge, deleteBadge };
}

export default useBadge;
