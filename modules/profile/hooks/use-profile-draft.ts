"use client";

import { useEffect, useState } from "react";
import { emptyProfileDraft, type ProfileDraft } from "@/modules/profile/types";

const PROFILE_STORAGE_KEY = "bdmr-profile-draft-v1";

export function useProfileDraft() {
  const [profile, setProfile] = useState<ProfileDraft>(emptyProfileDraft);
  const [isReady, setIsReady] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const stored = window.localStorage.getItem(PROFILE_STORAGE_KEY);
        if (stored) setProfile({ ...emptyProfileDraft, ...JSON.parse(stored) });
      } catch {
        // Keep the empty draft if browser storage is unavailable or invalid.
      }
      setIsReady(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function update<K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function updateAddress(key: keyof ProfileDraft["shipping_address"], value: string) {
    setProfile((current) => ({ ...current, shipping_address: { ...current.shipping_address, [key]: value } }));
    setSaved(false);
  }

  function save() {
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }

  return { profile, isReady, saved, update, updateAddress, save };
}
