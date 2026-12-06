import { describe, expect, it } from "vitest";
import {
  isWholeTextSilenceHallucination,
  normalizeForHallucinationLookup,
} from "../../src/utils/hallucination-text";
import { shouldDropSegment } from "../../src/pipeline/utils/segment-filter";

describe("normalizeForHallucinationLookup", () => {
  it("drops Japanese and ASCII punctuation and symbols", () => {
    expect(
      normalizeForHallucinationLookup("ご視聴ありがとうございました。"),
    ).toBe("ご視聴ありがとうございました");
    expect(
      normalizeForHallucinationLookup("♪ ご視聴ありがとうございました！ ♪"),
    ).toBe("ご視聴ありがとうございました");
    expect(
      normalizeForHallucinationLookup("では、ご視聴ありがとうございました。"),
    ).toBe("では ご視聴ありがとうございました");
    expect(normalizeForHallucinationLookup("  Thanks for watching!  ")).toBe(
      "thanks for watching",
    );
  });

  it("keeps apostrophes, which the phrase list uses", () => {
    expect(normalizeForHallucinationLookup("I’m done.")).toBe("i'm done");
  });
});

describe("shouldDropSegment with punctuation", () => {
  it.each([
    "ご視聴ありがとうございました",
    "ご視聴ありがとうございました。",
    "ご視聴ありがとうございました!",
    "ご視聴ありがとうございました！",
    "では、ご視聴ありがとうございました。",
    "Thanks for watching!",
  ])("drops %s when no-speech probability is moderate", (text) => {
    expect(shouldDropSegment({ text, noSpeechProb: 0.5 })).toBe(true);
  });

  it("keeps a known phrase when the model is confident there is speech", () => {
    expect(
      shouldDropSegment({
        text: "ご視聴ありがとうございました。",
        noSpeechProb: 0.1,
      }),
    ).toBe(false);
  });

  it("keeps ordinary speech", () => {
    expect(
      shouldDropSegment({
        text: "明日の会議は10時からです。",
        noSpeechProb: 0.5,
      }),
    ).toBe(false);
  });
});

describe("isWholeTextSilenceHallucination", () => {
  it.each([
    "ご視聴ありがとうございました",
    "ご視聴ありがとうございました。",
    " ご視聴ありがとうございました。 ",
    "では、ご視聴ありがとうございました。",
    "ご視聴ありがとうございました。チャンネル登録お願いします。",
    "ご視聴ありがとうございました ご視聴ありがとうございました",
    "最後までご視聴いただきありがとうございました！",
    "♪ チャンネル登録よろしくお願いします ♪",
    "Thank you for watching.",
  ])("matches %s", (text) => {
    expect(isWholeTextSilenceHallucination(text)).toBe(true);
  });

  it.each([
    "",
    "   ",
    "。",
    "ありがとうございました",
    "Thank you.",
    "今日の配信、ご視聴ありがとうございました。",
    "ご視聴ありがとうございました。次は資料を直します。",
    "明日の会議は10時からです。",
  ])("does not match %s", (text) => {
    expect(isWholeTextSilenceHallucination(text)).toBe(false);
  });
});
