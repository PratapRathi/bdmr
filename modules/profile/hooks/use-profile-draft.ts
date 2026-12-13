"use client";

import { useState } from "react";
import { commerceApi } from "@/modules/commerce/shopify";
import type { CustomerProfileFieldError } from "@/modules/commerce/shopify";
import { profileDraftFromCustomer, type ProfileDraft } from "@/modules/profile/types";

function messageForFieldError(error: CustomerProfileFieldError) {
  const field = error.field?.at(-1);
  return field ? `${field}: ${error.message}` : error.message;
}

export function useProfileDraft(initialProfile: ProfileDraft) {
  const [profile, setProfile] = useState(initialProfile);
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  function update<K extends Exclude<keyof ProfileDraft, "shipping_address" | "address_id">>(key: K, value: ProfileDraft[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
    setSaved(false);
    setErrors([]);
  }

  function updateAddress(key: keyof ProfileDraft["shipping_address"], value: string) {
    setProfile((current) => ({ ...current, shipping_address: { ...current.shipping_address, [key]: value } }));
    setSaved(false);
    setErrors([]);
  }

  async function save() {
    setIsSaving(true);
    setSaved(false);
    setErrors([]);
    try {
      const result = await commerceApi.updateCustomerProfile({
        addressId: profile.address_id,
        firstName: profile.first_name,
        lastName: profile.last_name,
        address: {
          address1: profile.shipping_address.address,
          address2: profile.shipping_address.address2,
          city: profile.shipping_address.city,
          zoneCode: profile.shipping_address.state,
          countryCode: profile.shipping_address.country_code,
          zip: profile.shipping_address.postal_code,
          phoneNumber: profile.mobile,
        },
      });
      setProfile(profileDraftFromCustomer(result.profile));
      if (result.errors.length) {
        setErrors(result.errors.map(messageForFieldError));
      } else {
        setSaved(true);
      }
    } catch (error) {
      setErrors([error instanceof Error ? error.message : "Profile changes could not be saved."]);
    } finally {
      setIsSaving(false);
    }
  }

  return { profile, saved, isSaving, errors, update, updateAddress, save };
}
