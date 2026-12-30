type Entity = Record<string, unknown>;

const entityTypes: Record<string, string> = {
  FAQPage: "faq",
  Blog: "blog",
  ItemList: "items",
};

/** Keep authored IDs and citations. A question's permalink identifies its visible answer. */
export function pageEntities(url: string, data?: object | object[]): Entity[] {
  const nodes: Entity[] = Array.isArray(data) ? data : data ? [data] : [];
  return nodes.map(node => {
    const type = String(node["@type"]);
    const fragment = entityTypes[type];
    if (!fragment) return node;
    const identified = { ...node, "@id": node["@id"] ?? `${url}#${fragment}` };
    if (type !== "FAQPage" || !Array.isArray(node.mainEntity))
      return identified;
    return {
      ...identified,
      mainEntity: node.mainEntity.map(question => {
        const source = question.url;
        if (typeof source !== "string" || !source.startsWith(url + "#"))
          return question;
        return {
          ...question,
          "@id": question["@id"] ?? source,
          acceptedAnswer: { url: source, ...question.acceptedAnswer },
        };
      }),
    };
  });
}
