import { markWorkbook } from "../../evaluation.js";

export const positionType = (file) => /\.csv$/i.test(file) ? "CSV record" : "Excel row";

export function workbookSheets(output, mark) {
  const sheets = [
    { name: "Fee rollup", rows: output.summary },
    { name: "Source references", rows: output.sources.map((row) => ({ ...row, positionType: positionType(row.file) })) },
  ];
  if (output.close) {
    sheets.push({ name: "Close review", rows: output.close.totals });
    sheets.push({ name: "Close source trace", rows: output.close.trace.map((row) => ({ ...row, positionType: positionType(row.file) })) });
  }
  return markWorkbook(sheets, mark);
}
