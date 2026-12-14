"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {execFileSync}=require("node:child_process");
const {Script}=require("node:vm");

require("../content.js");
require("../pairs.js");
const models=globalThis.CELESTIAL_MODELS;
const pairs=globalThis.CELESTIAL_PAIRS;
const byId=new Map(models.map(model=>[model.id,model]));
const root=path.join(__dirname,"..");

function checkSource(source){
  assert.ok(source.label.trim());
  assert.equal(new URL(source.url).protocol,"https:");
}

test("every star has a unique identifier and three sourced planets",()=>{
  assert.ok(models.length>0);
  assert.equal(byId.size,models.length);
  for(const model of models){
    assert.match(model.id,/^[a-z0-9-]+$/);
    assert.ok(model.brightness>0&&model.brightness<=1);
    assert.deepEqual(model.planets.map(p=>p.kind).sort(),["limit","strength","workflow"]);
    for(const planet of model.planets){
      assert.ok(planet.label&&planet.title&&planet.body);
      checkSource(planet.source);
    }
  }
});

test("each comet compares two models and links to the correct destination",()=>{
  for(const [id,pair] of Object.entries(pairs)){
    assert.ok(byId.has(id),id);
    assert.notEqual(id,pair.targetId);
    assert.equal(pair.accounts.length,2);
    assert.ok(pair.accounts.every(item=>item.value&&item.detail));
    assert.ok(pair.sources.length>0);
    pair.sources.forEach(checkSource);
    const target=byId.get(pair.targetId);
    if(target){
      assert.equal(pair.targetName,target.name);
      assert.equal(pair.targetGroup,target.group);
    }
  }
  assert.equal(pairs["kling-4"].targetId,"happywan");
  assert.equal(pairs.happywan.targetId,"seedance-2-5");
});

test("the standalone build embeds every local asset in page order",t=>{
  const folder=fs.mkdtempSync(path.join(root,".atlas-test-"));
  const out=path.join(folder,"atlas.html");
  t.after(()=>{
    if(fs.existsSync(out))fs.unlinkSync(out);
    fs.rmdirSync(folder);
  });
  execFileSync(process.execPath,[path.join(root,"build.cjs"),out]);
  const html=fs.readFileSync(out,"utf8");
  const read=file=>fs.readFileSync(path.join(root,file),"utf8").trim();
  assert.doesNotMatch(html,/<script[^>]+src=|<link[^>]+stylesheet/);
  assert.ok(html.includes(read("flight.css")));
  const scripts=[...read("index.html").matchAll(/<script defer src="([^"?]+)(?:\?[^"]*)?"/g)];
  assert.ok(scripts.length>0);
  let cursor=0;
  for(const [,file] of scripts){
    const source=read(file);
    new Script(source,{filename:file});
    const index=html.indexOf(source,cursor);
    assert.ok(index>=cursor,file);
    cursor=index+source.length;
  }
});
