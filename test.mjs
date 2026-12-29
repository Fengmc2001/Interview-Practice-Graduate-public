import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const src = name => readFileSync(new URL("docs/"+name,import.meta.url),"utf8");
const questions = vm.runInNewContext(src("questions.js")+"\nquestions;");
test("Every prompt has an English and Japanese follow-up, hint and fictional response",()=>{
  assert.equal(questions.length,18);
  assert.equal(new Set(questions.map(q=>q.id)).size,18);
  for(const group of ["study","methods","team"]) assert.equal(questions.filter(q=>q.group===group).length,6);
  for(const lang of ["en","ja"]){
    assert.equal(new Set(questions.map(q=>q[lang][0])).size,18);
    for(const item of questions){
      assert.equal(item[lang].length,4);
      for(const field of item[lang]){
        assert.match(field,lang==="ja"?/[ぁ-んァ-ン]/u:/[a-zA-Z]/u);
        assert.doesNotMatch(field,/@|https?:|\d{6}|[A-Z]:\\/);
      }
    }
  }
});
test("The page loads local assets and blocks network connections from scripts",()=>{
  const html=src("index.html");
  assert.match(html,/connect-src 'none'/);
  assert.doesNotMatch(html,/(?:script|link|img) [^>]*(?:src|href)="https?:/);
  assert.doesNotMatch(src("practice.js"),/fetch\(|XMLHttpRequest|localStorage|sessionStorage|sendBeacon/);
});
