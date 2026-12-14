"use strict";
const fs=require("node:fs");
const path=require("node:path");
const read=(name)=>fs.readFileSync(path.join(__dirname,name),"utf8");
const assets=["content.js","pairs.js","visuals.js","space.js","flight.js"];
const html=read("index.html")
  .replace(/<link rel="stylesheet" href="flight\.css(?:\?[^"]*)?">/,()=>"<style>\n"+read("flight.css")+"\n</style>")
  .replace(/<script defer src="[^"]+"><\/script>\r?\n/g,"")
  .replace("</body>",()=>assets.map(file=>"<script>\n"+read(file).replace(/<\/script/gi,"<\\/script")+"\n</script>").join("\n")+"\n</body>");
const output=process.argv[2]?path.resolve(process.argv[2]):path.join(__dirname,"..","星际航行.html");
fs.mkdirSync(path.dirname(output),{recursive:true});
fs.writeFileSync(output,html,"utf8");
console.log(output);
