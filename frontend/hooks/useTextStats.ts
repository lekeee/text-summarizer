import { useMemo } from "react";

export const WORDS_PER_PAGE = 300;

const WORD = /\p{L}+/gu;
const SENTENCE_BREAK = /(?<=[.!?…])\s+(?=[\p{Lu}\d"„«(])|\n\s*\n/u;
const LETTER = /\p{L}/u;

export function countWords(text: string): number {
  return text.match(WORD)?.length ?? 0;
}

export function countSentences(text: string): number {
  return text.split(SENTENCE_BREAK).filter((part) => LETTER.test(part)).length;
}

export function useTextStats(text: string) {
  return useMemo(() => {
    const words = countWords(text);
    return {
      words,
      sentences: countSentences(text),
      pages: words / WORDS_PER_PAGE,
    };
  }, [text]);
}
