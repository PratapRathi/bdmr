export type ProfileDraft = {
  first_name: string;
  last_name: string;
  email_address: string;
  phone: string;
  mobile: string;
  shipping_address: {
    address: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
};

export const emptyProfileDraft: ProfileDraft = {
  first_name: "",
  last_name: "",
  email_address: "",
  phone: "",
  mobile: "",
  shipping_address: { address: "", city: "", state: "", postal_code: "", country: "India" },
};
