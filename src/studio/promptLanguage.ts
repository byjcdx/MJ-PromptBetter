export function hasNonLatinText(text: string) {
  return [...text.matchAll(/\p{Letter}/gu)].some(([letter]) => !/\p{Script=Latin}/u.test(letter));
}

export function isEnglishPromptBody(body: string) {
  const unquoted = body.replace(/"[^"]*"/g, '');
  return Boolean(body.trim()) && !hasNonLatinText(body) && !/(?:^|\s)--[a-z]|\/imagine/i.test(unquoted);
}
