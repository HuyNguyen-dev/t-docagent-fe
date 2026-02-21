export function capitalizeFirstLetter(value: string | undefined) {
  if (typeof value !== "string" || value.length === 0) {
    return value;
  }
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function replaceText(value: string) {
  return value
    .replace(/<\/?code[^>]*>/g, '')
    .replace(/\\n/g, '\n');
}
export const getProviderIcon = (provider?: string) => {
  switch (provider) {
    case 'openai':
      return '/images/open-ai.svg';
    case 'googleai':
      return '/images/gemini.svg';
    default:
      return '/images/azure.svg';
  }
};
export function formatNumber(value: number) {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
export function capitalizeWords(str: string) {
  return str
    .split(" ")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
export function cleanedText(text: string) {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\s+([,:;!?)\]])/g, '$1')
    .replace(/([(\[])\s+/g, '$1')
    .trim();
}