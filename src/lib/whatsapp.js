import data from "../data/data.json";

// Digits only, with the country code. With no number set, there is no link
// and the button stays hidden.
const number = data.whatsapp.number.replace(/\D/g, "");

export const WHATSAPP_URL = number
  ? `https://wa.me/${number}?text=${encodeURIComponent(data.whatsapp.message)}`
  : null;
