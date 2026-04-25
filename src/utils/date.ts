const DEFAULT_TIMEZONE = "America/Fortaleza";

export const formatMessageTime = (createdAt?: string): string => {
  if (!createdAt) return "enviando...";

  const value = new Date(createdAt);
  if (Number.isNaN(value.getTime())) return "enviando...";

  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || DEFAULT_TIMEZONE,
  }).format(value);
};
