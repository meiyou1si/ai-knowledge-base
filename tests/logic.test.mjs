import test from "node:test";
import assert from "node:assert";
/* 与 app.js 中 normalizeTitle/titlesSimilar 同口径的纯逻辑测试 */
const normalizeTitle = s => String(s ?? "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
function titlesSimilar(a,b){const x=normalizeTitle(a),y=normalizeTitle(b);if(!x||!y)return false;if(x===y)return true;const s=Math.min(x.length,y.length);return s>=4&&Math.abs(x.length-y.length)<=3&&(x.includes(y)||y.includes(x));}
test("标题归一化去标点空格",()=>assert.equal(normalizeTitle(" 租赁 负债！"),"租赁负债"));
test("相似标题判重",()=>assert.ok(titlesSimilar("租赁负债计量","租赁负债计量方法")));
test("不同标题不判重",()=>assert.ok(!titlesSimilar("租赁负债","使用权资产")));
