export const EVALUATION_MARK = "Evaluation copy";

export function evaluationFilename(name, { licensed }) {
  if (licensed) return name;
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(0, dot) + "-evaluation" + name.slice(dot) : name + "-evaluation";
}

export function markWorkbook(sheets, { licensed, product, link }) {
  if (licensed) return sheets;
  return [{
    name: EVALUATION_MARK,
    aoa: [
      ["This workbook was made with an evaluation copy of " + product + "."],
      ["A license removes this sheet and covers commercial use."],
      ["Get a license: " + link],
    ],
  }, ...sheets];
}

export function markReceiptCsv(csv, { licensed, link }) {
  if (licensed) return csv;
  return csv + '\r\n"' + EVALUATION_MARK + '","' + link.replaceAll('"', '""') + '"';
}

export function markReviewReceipt(receipt, { licensed, link }) {
  return licensed ? receipt : { ...receipt, evaluation: { notice: EVALUATION_MARK, license: link } };
}
