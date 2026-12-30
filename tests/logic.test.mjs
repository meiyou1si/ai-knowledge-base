import test from "node:test";
import assert from "node:assert";
/* 与 app.js 中 normalizeTitle/titlesSimilar 同口径的纯逻辑测试 */
const normalizeTitle = s => String(s ?? "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
function titlesSimilar(a,b){const x=normalizeTitle(a),y=normalizeTitle(b);if(!x||!y)return false;if(x===y)return true;const s=Math.min(x.length,y.length);return s>=4&&Math.abs(x.length-y.length)<=3&&(x.includes(y)||y.includes(x));}
test("标题归一化去标点空格",()=>assert.equal(normalizeTitle(" 租赁 负债！"),"租赁负债"));
test("相似标题判重",()=>assert.ok(titlesSimilar("租赁负债计量","租赁负债计量方法")));
test("不同标题不判重",()=>assert.ok(!titlesSimilar("租赁负债","使用权资产")));

function contentSimilarity(a, b){
  const grams = t => {
    const x = normalizeTitle(t), set = new Set();
    for(let i = 0; i + 1 < x.length; i++) set.add(x.slice(i, i + 2));
    return set;
  };
  const A = grams(a), B = grams(b);
  if(!A.size || !B.size) return 0;
  let hit = 0; for(const g of A) if(B.has(g)) hit++;
  return 2 * hit / (A.size + B.size);
}
test("内容高度相似判重，不同内容不判重", () => {
  const a = "租赁负债是租赁付款额按折现率折现的现值，担保余值按预计应支付款项计入";
  const b = "租赁负债按租赁付款额折现计算现值，担保余值只计预计应支付的款项部分";
  const c = "特征值是满足特征方程的数，特征向量必须是非零向量";
  assert.ok(contentSimilarity(a, b) > 0.5);
  assert.ok(contentSimilarity(a, c) < 0.3);
});
