import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { join } from "node:path";
import { tmpdir } from "node:os";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : "playwright");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:17881/";
const browser = await chromium.launch({ args: ["--no-sandbox"] });
try {
  for (const width of [320, 390, 1440]) {
    const p = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    p.on("pageerror", e => errors.push(String(e)));
    for (const elea of [false, true]) {
      for (const [old,target,title,selector,count] of [
        ["personnages/quiz","personnages","Personnages",".explorer-character-card",17],
        ["situations/quiz","situations","Situations",".public-situation-card",61],
      ]) {
        const prefix = base + (elea ? "?context=elea" : "") + "#/";
        await p.goto(prefix + old);
        await p.waitForURL(prefix + target);
        await p.getByRole("heading",{level:1,name:title,exact:true}).waitFor();
        assert.equal(await p.locator(selector).count(), count);
        assert.equal(await p.locator('a[href$="/quiz"],.quiz-page,.public-situations-quiz').count(),0);
        assert.equal(await p.locator(".public-nav").count(),elea ? 0 : 1);
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1));
        await p.reload();
        await p.getByRole("heading",{level:1,name:title,exact:true}).waitFor();
        assert.equal(await p.locator(selector).count(), count);
        if (!elea) await p.screenshot({path:join(process.env.VISUAL_DIR || tmpdir(),`sans-quiz-${target}-${width}.png`)});
        console.log("RETRAIT_QUIZ_OK",target,width,elea?"elea":"public");
      }
    }
    assert.deepEqual(errors,[]);
    await p.close();
  }
} finally { await browser.close(); }
