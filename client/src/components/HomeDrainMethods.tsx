import AnimatedDisclosure from "./AnimatedDisclosure";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";

const METHODS = [
  {
    name: "機械疏通",
    benefit: "處理局部淤塞",
    description:
      "師傅按淤塞位置、喉管直徑、彎位同入口揀工具。懷疑有硬物、接駁鬆脫或喉管損壞，會先檢查再決定要唔要拆裝。",
    href: "/services/toilet-unblocking",
  },
  {
    name: "高壓通渠／洗渠",
    benefit: "清理管段積聚物",
    description:
      "用高壓水流沖走主渠或商用管道內嘅積聚物。舊喉同室內去水口未必適合。施工前要檢查喉管物料、狀況、入口同污水排放安排。",
    href: "/services/high-pressure-jetting",
  },
  {
    name: "CCTV 照渠",
    benefit: "查看管內情況",
    description:
      "反覆塞渠或原因未明，可用鏡頭檢查。積水、油污、彎位同入口大小會限制視野，有時要先疏通。照渠本身唔會清走淤塞，事前要確認檢查範圍同會否提供影像。",
    href: "/services/cctv-drain-inspection",
  },
];

export default function HomeDrainMethods() {
  return (
    <section
      className="brand-section home-drain-methods"
      aria-labelledby="home-methods-heading"
    >
      <div className="container">
        <div className="section-heading">
          <div>
            <h2 id="home-methods-heading">通渠方法點樣揀？</h2>
          </div>
        </div>
        <div className="home-drain-methods__grid">
          {METHODS.map((method, index) => (
            <article key={method.name} className="reveal">
              <img
                src={`/images/home/method-${index}.webp`}
                width="420"
                height="260"
                loading="lazy"
                decoding="async"
                alt={`${method.name}設備示意插圖`}
              />
              <h3>
                <Link href={method.href}>
                  {method.name} <ArrowRight aria-hidden="true" />
                </Link>
              </h3>
              <p>{method.description}</p>
            </article>
          ))}
        </div>
        <AnimatedDisclosure
          id="home-method-details"
          title="師傅帶工具上門前要確認咩？"
          className="home-method-details"
        >
          <p>
            傳檢查口、櫃底同通道相片，講明有冇樓梯、可用空間同管理處進場要求，方便師傅安排搬運。
          </p>
          <Link href="/blog/drain-tool-selection-guide">
            查看工具選擇指南 <ArrowRight aria-hidden="true" />
          </Link>
        </AnimatedDisclosure>
      </div>
    </section>
  );
}
