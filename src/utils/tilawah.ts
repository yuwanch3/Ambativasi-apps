/**
 * Logika pengenalan bacaan Tilawah, dipindahkan apa adanya dari layar
 * `speech/qur'an` supaya perilaku penilaian kata tidak berubah.
 * Tampilan barunya ada di `app/tilawah`.
 */

export type WordStatus = "idle" | "correct" | "wrong";

export type VerseProgress = {
  statuses: WordStatus[];
  matchedWords: number;
  hasWrong: boolean;
  isComplete: boolean;
};

// Menghapus harakat dan menyamakan bentuk huruf Arab agar mudah dibandingkan.
export function normalizeArabic(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]/g, "")
    .replace(/[إأآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ـ/g, "")
    .replace(/[^\u0621-\u064a\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Menggabungkan awalan Arab seperti ب, و, ف, ل, ك yang kadang dipisah oleh speech recognition.
export function mergeArabicPrefixWords(text: string, removeHarakat = true): string[] {
  const preparedText = removeHarakat
    ? normalizeArabic(text)
    : text.replace(/\s+/g, " ").trim();

  const words = preparedText.split(/\s+/).filter(Boolean);

  const mergedWords: string[] = [];

  for (let index = 0; index < words.length; index += 1) {
    const currentWord = words[index];
    const nextWord = words[index + 1];

    const normalizedCurrentWord = normalizeArabic(currentWord);

    const isArabicPrefix = ["ب", "و", "ف", "ل", "ك"].includes(
      normalizedCurrentWord,
    );

    if (isArabicPrefix && nextWord) {
      mergedWords.push(`${currentWord}${nextWord}`);

      index += 1;
      continue;
    }

    mergedWords.push(currentWord);
  }

  return mergedWords;
}

// Menghitung jumlah perbedaan karakter antara dua kata.
function calculateEditDistance(firstText: string, secondText: string): number {
  const rows = firstText.length + 1;
  const columns = secondText.length + 1;

  const distances = Array.from({ length: rows }, () =>
    Array<number>(columns).fill(0),
  );

  for (let row = 0; row < rows; row += 1) {
    distances[row][0] = row;
  }

  for (let column = 0; column < columns; column += 1) {
    distances[0][column] = column;
  }

  for (let row = 1; row < rows; row += 1) {
    for (let column = 1; column < columns; column += 1) {
      const substitutionCost =
        firstText[row - 1] === secondText[column - 1] ? 0 : 1;

      distances[row][column] = Math.min(
        distances[row - 1][column] + 1,
        distances[row][column - 1] + 1,
        distances[row - 1][column - 1] + substitutionCost,
      );
    }
  }

  return distances[rows - 1][columns - 1];
}

// Skor kemiripan 0-1 untuk penyelarasan kata.
// Huruf pertama harus sama; jika beda dianggap tidak cocok sama sekali.
function calculateSimilarity(spokenText: string, expectedText: string): number {
  const spoken = normalizeArabic(spokenText);
  const expected = normalizeArabic(expectedText);

  if (!spoken || !expected) {
    return 0;
  }

  if (spoken === expected) {
    return 1;
  }

  if (spoken[0] !== expected[0]) {
    return 0;
  }

  const longestLength = Math.max(spoken.length, expected.length);

  const editDistance = calculateEditDistance(spoken, expected);

  return Math.max(0, 1 - editDistance / longestLength);
}

// Keputusan tegas benar atau salah sebuah kata.
// Jauh lebih ketat daripada skor penyelarasan:
// hanya kata dengan kemiripan tinggi yang dianggap benar.
const WORD_CORRECT_THRESHOLD = 0.85;

export function isWordCorrect(spokenText: string, expectedText: string): boolean {
  const spoken = normalizeArabic(spokenText);
  const expected = normalizeArabic(expectedText);

  if (!spoken || !expected) {
    return false;
  }

  if (spoken === expected) {
    return true;
  }

  return calculateSimilarity(spoken, expected) >= WORD_CORRECT_THRESHOLD;
}

// Menyelaraskan kata yang diucapkan dengan kata yang diharapkan.
// Dynamic programming (monotone matching) sehingga kata yang
// bertambah atau hilang dari hasil speech recognition tidak
// menggeser penilaian kata-kata berikutnya.
function alignWords(
  spokenWords: string[],
  expectedWords: string[],
): (number | null)[] {
  const spokenCount = spokenWords.length;
  const expectedCount = expectedWords.length;

  const scores: number[][] = [];

  for (let i = 0; i < spokenCount; i += 1) {
    scores[i] = [];

    for (let j = 0; j < expectedCount; j += 1) {
      scores[i][j] = calculateSimilarity(spokenWords[i], expectedWords[j]);
    }
  }

  const dp: number[][] = [];

  for (let i = 0; i <= spokenCount; i += 1) {
    dp[i] = new Array<number>(expectedCount + 1).fill(0);
  }

  const backtrack: string[][] = [];

  for (let i = 0; i <= spokenCount; i += 1) {
    backtrack[i] = new Array<string>(expectedCount + 1).fill("");
  }

  for (let i = 1; i <= spokenCount; i += 1) {
    for (let j = 1; j <= expectedCount; j += 1) {
      const matchScore = dp[i - 1][j - 1] + scores[i - 1][j - 1];
      const skipSpokenScore = dp[i - 1][j];
      const skipExpectedScore = dp[i][j - 1];

      if (matchScore >= skipSpokenScore && matchScore >= skipExpectedScore) {
        dp[i][j] = matchScore;
        backtrack[i][j] = "match";
      } else if (skipSpokenScore >= skipExpectedScore) {
        dp[i][j] = skipSpokenScore;
        backtrack[i][j] = "skipSpoken";
      } else {
        dp[i][j] = skipExpectedScore;
        backtrack[i][j] = "skipExpected";
      }
    }
  }

  // Backtrack untuk mencari pasangan spoken -> expected.
  const matchedExpected: (number | null)[] = new Array(expectedCount).fill(
    null,
  );

  let spokenIndex = spokenCount;
  let expectedIndex = expectedCount;

  while (spokenIndex > 0 && expectedIndex > 0) {
    const choice = backtrack[spokenIndex][expectedIndex];

    if (choice === "match") {
      matchedExpected[expectedIndex - 1] = spokenIndex - 1;
      spokenIndex -= 1;
      expectedIndex -= 1;
    } else if (choice === "skipSpoken") {
      spokenIndex -= 1;
    } else {
      expectedIndex -= 1;
    }
  }

  return matchedExpected;
}

// Membuat status awal semua kata menjadi idle atau hitam.
export function getInitialWordStatuses(verseText: string): WordStatus[] {
  return mergeArabicPrefixWords(verseText, false).map(() => "idle");
}

// Memeriksa bacaan pengguna dan menentukan kata benar, salah, atau belum dibaca.
export function getVerseProgress(
  spokenText: string,
  verseText: string,
): VerseProgress {
  const spokenWords = mergeArabicPrefixWords(spokenText, true);

  const rawExpectedWords = mergeArabicPrefixWords(verseText, false);

  const expectedWords = rawExpectedWords.map((word) => normalizeArabic(word));

  const statuses: WordStatus[] = rawExpectedWords.map(() => "idle");

  if (spokenWords.length === 0) {
    return {
      statuses,
      matchedWords: 0,
      hasWrong: false,
      isComplete: false,
    };
  }

  const matchedExpected = alignWords(spokenWords, expectedWords);

  // Indeks kata harapan terakhir yang mendapat pasangan ucapan.
  // Kata harapan setelah indeks ini dianggap belum terbaca (idle).
  let lastMatchedIndex = -1;

  for (let index = 0; index < matchedExpected.length; index += 1) {
    if (matchedExpected[index] !== null) {
      lastMatchedIndex = index;
    }
  }

  let matchedWords = 0;
  let hasWrong = false;

  for (let index = 0; index < rawExpectedWords.length; index += 1) {
    if (index > lastMatchedIndex) {
      continue;
    }

    const spokenIndex = matchedExpected[index];

    if (
      spokenIndex !== null &&
      isWordCorrect(spokenWords[spokenIndex], rawExpectedWords[index])
    ) {
      statuses[index] = "correct";
      matchedWords += 1;
    } else {
      statuses[index] = "wrong";
      hasWrong = true;
    }
  }

  const isComplete = matchedWords === rawExpectedWords.length && !hasWrong;

  return {
    statuses,
    matchedWords,
    hasWrong,
    isComplete,
  };
}

// Menambahkan kembali harakat untuk tampilan Teks Terdengar jika kata cocok.
export function restoreHarakatFromExpected(
  transcript: string,
  expectedText: string,
): string {
  if (!transcript.trim()) {
    return "";
  }

  const transcriptWords = mergeArabicPrefixWords(transcript, true);

  const expectedWords = mergeArabicPrefixWords(expectedText, false);

  return transcriptWords
    .map((transcriptWord, index) => {
      const expectedWord = expectedWords[index];

      if (!expectedWord) {
        return transcriptWord;
      }

      const normalizedTranscriptWord = normalizeArabic(transcriptWord);

      const normalizedExpectedWord = normalizeArabic(expectedWord);

      if (normalizedTranscriptWord === normalizedExpectedWord) {
        return expectedWord;
      }

      return transcriptWord;
    })
    .join(" ");
}

// Menggabungkan hasil speech recognition bertahap agar kata tidak berulang.
export function mergeTranscriptParts(
  finalizedText: string,
  incomingText: string,
): string {
  const finalized = finalizedText.replace(/\s+/g, " ").trim();

  const incoming = incomingText.replace(/\s+/g, " ").trim();

  if (!finalized) {
    return incoming;
  }

  if (!incoming) {
    return finalized;
  }

  const normalizedFinalized = normalizeArabic(finalized);

  const normalizedIncoming = normalizeArabic(incoming);

  if (
    normalizedIncoming === normalizedFinalized ||
    normalizedIncoming.startsWith(normalizedFinalized)
  ) {
    return incoming;
  }

  if (normalizedFinalized.startsWith(normalizedIncoming)) {
    return finalized;
  }

  const finalizedWords = finalized.split(/\s+/);
  const incomingWords = incoming.split(/\s+/);

  const maximumOverlap = Math.min(finalizedWords.length, incomingWords.length);

  let overlapLength = 0;

  for (let length = maximumOverlap; length > 0; length -= 1) {
    const finalizedEnding = finalizedWords
      .slice(-length)
      .map(normalizeArabic)
      .join(" ");

    const incomingBeginning = incomingWords
      .slice(0, length)
      .map(normalizeArabic)
      .join(" ");

    if (finalizedEnding === incomingBeginning) {
      overlapLength = length;
      break;
    }
  }

  return [...finalizedWords, ...incomingWords.slice(overlapLength)]
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}
