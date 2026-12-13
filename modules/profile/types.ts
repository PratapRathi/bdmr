export type ProfileDraft = {
  address_id: string | null;
  first_name: string;
  last_name: string;
  email_address: string;
  phone: string;
  mobile: string;
  shipping_address: {
    address: string;
    address2: string;
    city: string;
    state: string;
    country_code: string;
    postal_code: string;
  };
};

export const emptyProfileDraft: ProfileDraft = {
  address_id: null,
  first_name: "",
  last_name: "",
  email_address: "",
  phone: "",
  mobile: "",
  shipping_address: { address: "", address2: "", city: "", state: "", country_code: "IN", postal_code: "" },
};

export function profileDraftFromCustomer(customer: {
  firstName: string | null;
  lastName: string | null;
  emailAddress: string;
  phoneNumber: string | null;
  defaultAddress: {
    id: string;
    address1: string;
    address2: string | null;
    city: string;
    zoneCode: string | null;
    province: string;
    countryCode: string;
    zip: string;
    phoneNumber: string | null;
  } | null;
}): ProfileDraft {
  const address = customer.defaultAddress;
  const phone = address?.phoneNumber || customer.phoneNumber || "";
  return {
    address_id: address?.id ?? null,
    first_name: customer.firstName ?? "",
    last_name: customer.lastName ?? "",
    email_address: customer.emailAddress,
    phone,
    mobile: phone,
    shipping_address: {
      address: address?.address1 ?? "",
      address2: address?.address2 ?? "",
      city: address?.city ?? "",
      state: address?.zoneCode ?? address?.province ?? "",
      country_code: address?.countryCode?.trim().toUpperCase() || "IN",
      postal_code: address?.zip ?? "",
    },
  };
}
