import { vi } from "vitest";
import "@testing-library/jest-dom";

console.log = () => {};
console.info = () => {};
console.warn = () => {};
console.error = () => {};

class MemoryStorage implements Storage {
  #store = new Map<string, string>();

  get length() {
    return this.#store.size;
  }

  clear() {
    this.#store.clear();
  }

  getItem(key: string) {
    return this.#store.get(key) ?? null;
  }

  key(index: number) {
    return [...this.#store.keys()][index] ?? null;
  }

  removeItem(key: string) {
    this.#store.delete(key);
  }

  setItem(key: string, value: string) {
    this.#store.set(key, value);
  }
}

Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  value: new MemoryStorage(),
});

Object.defineProperty(globalThis, "sessionStorage", {
  configurable: true,
  value: new MemoryStorage(),
});

const mockI18nObj = {
  t: (key: string, subs?: string[]) => {
    if (subs?.length) return `${key}[${subs.join(",")}]`;
    return key;
  },
  getLocale: () => "en",
  getPreference: () => "auto",
  setLocale: vi.fn(),
  subscribe: () => () => {},
};

const mockI18n = {
  i18n: mockI18nObj,
  default: mockI18nObj,
  useLocale: () => "en",
  useI18n: () => ({
    t: mockI18nObj.t,
    locale: "en",
    setLocale: mockI18nObj.setLocale,
    preference: "auto",
  }),
  UI_LANGUAGES: [
    { code: "en", label: "English" },
    { code: "id", label: "Bahasa Indonesia" },
    { code: "zh-CN", label: "中文" },
    { code: "es", label: "Español" },
    { code: "pt-BR", label: "Português (Brasil)" },
    { code: "fr", label: "Français" },
    { code: "de", label: "Deutsch" },
  ],
};

vi.mock("#i18n", () => mockI18n);

vi.mock("#imports", () => ({
  i18n: mockI18nObj,
  browser: {
    i18n: {
      getMessage: (key: string) => key.replaceAll("_", "."),
      getUILanguage: () => "en-US",
    },
    storage: { local: { get: vi.fn(), set: vi.fn(), onChanged: { addListener: vi.fn(), removeListener: vi.fn() } } },
    runtime: { getManifest: () => ({ manifest_version: 3, name: "Mimik", version: "1.0.0" }) },
    tabs: {},
  },
  defineBackground: vi.fn(),
  defineContentScript: vi.fn(),
}));

vi.mock("wxt/testing", async () => {
  const actual = await vi.importActual<any>("wxt/testing");
  return {
    ...actual,
    fakeBrowser: {
      ...actual.fakeBrowser,
      i18n: {
        ...actual.fakeBrowser.i18n,
        getMessage: (key: string) => key.replaceAll("_", "."),
        getUILanguage: () => "en-US",
      },
      runtime: {
        ...actual.fakeBrowser.runtime,
        getManifest: () => ({
          manifest_version: 3,
          name: "Mimik",
          version: "1.0.0",
          description: "Test manifest",
        }),
      },
    },
  };
});

class ESBuildAndJSDOMCompatibleTextEncoder extends TextEncoder {
  constructor() {
    super();
  }

  encode(input: string) {
    if (typeof input !== "string") {
      throw new TypeError("`input` must be a string");
    }
    const decodedURI = decodeURIComponent(encodeURIComponent(input));
    const arr = new Uint8Array(decodedURI.length);
    const chars = decodedURI.split("");
    for (let i = 0; i < chars.length; i++) {
      arr[i] = decodedURI[i].charCodeAt(0);
    }
    return arr;
  }
}

globalThis.TextEncoder = ESBuildAndJSDOMCompatibleTextEncoder;
