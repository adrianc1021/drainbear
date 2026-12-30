import { SERVICE_DIRECTORY } from "./navigationDirectory";
import type { DrainAnswer } from "../../../shared/drainAnswers";

function normalize(text: string) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/馬桶|廁所/g, "坐廁")
    .replace(/鋅盆|洗碗盆|星盆/g, "鋅盤")
    .replace(/隔油井/g, "隔油池")
    .replace(/照喉|cctv/g, "照渠")
    .replace(/倒流|反湧|冒水|湧水/g, "倒灌")
    .replace(/\s+/g, "");
}

export function matchesQuestion(item: DrainAnswer, query: string) {
  const service = SERVICE_DIRECTORY.find(s => s.slug === item.serviceSlug);
  const text = normalize([service?.name, item.question, item.answer].join(" "));
  return query
    .trim()
    .split(/\s+/)
    .every(word => {
      const term = normalize(word);
      if (text.includes(term)) return true;
      const parts = term.match(
        /^(坐廁|鋅盤|洗手盆|廚房|浴室|地渠|隔油池|沙井)(.+)$/
      );
      return !!parts && text.includes(parts[1]) && text.includes(parts[2]);
    });
}
