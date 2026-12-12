const INITIALS = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"];
const VOWELS = [..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"];
const FINALS = [
  "",
  ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ",
];
const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;

// 한글 입력기는 "ㄱㅅ"을 "ㄳ"처럼 합치므로 누른 글쇠 단위로 되돌린다.
const COMPOUND_JAMO: Record<string, string> = {
  ㄳ: "ㄱㅅ",
  ㄵ: "ㄴㅈ",
  ㄶ: "ㄴㅎ",
  ㄺ: "ㄹㄱ",
  ㄻ: "ㄹㅁ",
  ㄼ: "ㄹㅂ",
  ㄽ: "ㄹㅅ",
  ㄾ: "ㄹㅌ",
  ㄿ: "ㄹㅍ",
  ㅀ: "ㄹㅎ",
  ㅄ: "ㅂㅅ",
  ㅘ: "ㅗㅏ",
  ㅙ: "ㅗㅐ",
  ㅚ: "ㅗㅣ",
  ㅝ: "ㅜㅓ",
  ㅞ: "ㅜㅔ",
  ㅟ: "ㅜㅣ",
  ㅢ: "ㅡㅣ",
};

function normalize(text: string): string {
  return text.normalize("NFC").replace(/\s/g, "").toLocaleLowerCase();
}

function splitSyllable(char: string): string[] {
  const code = char.charCodeAt(0);
  if (code < HANGUL_START || code > HANGUL_END) {
    return [char];
  }
  const offset = code - HANGUL_START;
  return [
    INITIALS[Math.floor(offset / 588)],
    VOWELS[Math.floor((offset % 588) / 28)],
    FINALS[offset % 28],
  ];
}

function toInitials(text: string): string {
  return [...text].map((char) => splitSyllable(char)[0]).join("");
}

function toJamo(text: string): string {
  return [...text]
    .flatMap(splitSyllable)
    .map((jamo) => COMPOUND_JAMO[jamo] ?? jamo)
    .join("");
}

/** 초성("ㄱㄹㅇ")이나 이름 일부로 찾고, 앞부분이 맞는 항목을 먼저 보여준다. */
export function searchKorean(items: string[], query: string): string[] {
  const jamoQuery = toJamo(normalize(query));
  if (!jamoQuery) {
    return items;
  }
  const toKey = /^[ㄱ-ㅎ]+$/.test(jamoQuery) ? toInitials : toJamo;
  const matches = items
    .map((item) => ({
      item,
      index: toKey(normalize(item)).indexOf(jamoQuery),
    }))
    .filter(({ index }) => index >= 0);
  return [
    ...matches.filter(({ index }) => index === 0),
    ...matches.filter(({ index }) => index > 0),
  ].map(({ item }) => item);
}

export function sortKorean(items: string[]): string[] {
  return [...items].sort((left, right) => left.localeCompare(right, "ko-KR"));
}
