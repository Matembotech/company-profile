export function normalizeTanzanianPhoneNumber(
  phone: string | null | undefined,
): string | null {
  if (!phone) {
    return null;
  }

  const compact = phone.trim().replace(/[\s().-]/g, "");

  if (/^0[67]\d{8}$/.test(compact)) {
    return `255${compact.slice(1)}`;
  }

  if (/^\+?255[67]\d{8}$/.test(compact)) {
    return compact.replace(/^\+/, "");
  }

  return null;
}

export function buildWhatsAppLink(
  phone: string | null | undefined,
  greeting = "",
): string | null {
  const internationalNumber = normalizeTanzanianPhoneNumber(phone);

  if (!internationalNumber) {
    return null;
  }

  const message = greeting.trim();
  const query = message ? `?text=${encodeURIComponent(message)}` : "";

  return `https://wa.me/${internationalNumber}${query}`;
}

export function buildSmsLink(
  phone: string | null | undefined,
): string | null {
  const internationalNumber = normalizeTanzanianPhoneNumber(phone);

  return internationalNumber ? `sms:+${internationalNumber}` : null;
}
