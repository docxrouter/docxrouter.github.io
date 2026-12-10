/**
 * 构建站点字体子集（无需构建步骤，产物直接提交）：
 *  1. 扫描 index.html / 404.html / en/index.html 中实际出现的字符，对 Noto Serif SC 做子集化；
 *     日/韩页不预载也不使用宋体子集（各自走系统衬线栈），因此不纳入扫描，避免子集膨胀；
 *  2. 复制 IBM Plex Sans / Mono 的 latin 子集。
 * 字体源与 subset-font 复用同级 docxrouter 项目的 node_modules。
 *
 * 用法：node scripts/build-fonts.mjs
 * 新增文案后重新执行即可。
 */
import { copyFile, mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const sourceRoot = process.env.DOCXROUTER_SRC
  ? path.resolve(process.env.DOCXROUTER_SRC)
  : path.resolve(root, "../docxrouter");

const require = createRequire(path.join(sourceRoot, "package.json"));
const subsetFont = require("subset-font");

const outDir = path.join(root, "assets/fonts");
const SERIF_WEIGHTS = [700, 900];
const COPY_FILES = [
  ["@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2", "ibm-plex-sans-latin-400-normal.woff2"],
  ["@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff2", "ibm-plex-sans-latin-500-normal.woff2"],
  ["@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff2", "ibm-plex-sans-latin-600-normal.woff2"],
  ["@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2", "ibm-plex-mono-latin-400-normal.woff2"],
  ["@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2", "ibm-plex-mono-latin-500-normal.woff2"],
];

async function exists(file) {
  try {
    await stat(file);
    return true;
  } catch {
    return false;
  }
}

async function collectCharset() {
  const chars = new Set();
  for (let cp = 0x20; cp <= 0xff; cp++) chars.add(String.fromCodePoint(cp));
  const punctuation =
    "，。、；：？！“”‘’（）《》〈〉【】「」『』—…·～＋－×÷＝≠≤≥→←↑↓⇒⇐✓✗●○◐◑■□▲△▼★☆§¶°‰％＃＆＊＠｜／＼［］｛｝＜＞∫√π₀₁₂₃₄₅₆₇₈₉₊↑△⊤";
  for (const ch of punctuation) chars.add(ch);

  const files = (await readdir(root)).filter((name) => name.endsWith(".html"));
  files.push(path.join("en", "index.html"));
  for (const name of files) {
    const text = await readFile(path.join(root, name), "utf8");
    for (const ch of text) {
      if (ch.codePointAt(0) > 0x7f) chars.add(ch);
    }
  }
  return [...chars].join("");
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const charset = await collectCharset();
  const cjkCount = [...charset].filter((ch) => ch.codePointAt(0) >= 0x2e80).length;

  for (const weight of SERIF_WEIGHTS) {
    const out = path.join(outDir, `docx-serif-${weight}.woff2`);
    const src = path.join(
      sourceRoot,
      `node_modules/@fontsource/noto-serif-sc/files/noto-serif-sc-chinese-simplified-${weight}-normal.woff2`,
    );
    if (!(await exists(src))) {
      if (await exists(out)) {
        console.warn(`[fonts] 缺少 ${src}，沿用已有子集文件`);
        continue;
      }
      throw new Error(`[fonts] 缺少字体源文件 ${src}，请先安装 docxrouter 的依赖`);
    }
    const buffer = await readFile(src);
    const subset = await subsetFont(buffer, charset, { targetFormat: "woff2" });
    await writeFile(out, subset);
    console.log(`[fonts] docx-serif-${weight}.woff2  ${(subset.length / 1024).toFixed(0)} KB（${cjkCount} 个汉字/符号）`);
  }

  for (const [from, to] of COPY_FILES) {
    const src = path.join(sourceRoot, "node_modules", from);
    if (!(await exists(src))) {
      console.warn(`[fonts] 缺少 ${from}，跳过`);
      continue;
    }
    await copyFile(src, path.join(outDir, to));
  }
  console.log("[fonts] IBM Plex Sans / Mono latin 子集已就绪");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
