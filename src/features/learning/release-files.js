import { moodleReceiptCsv } from "../../infrastructure/learning/question-bank.js";
import { evaluationFilename, markReceiptCsv, markReviewReceipt } from "../../evaluation.js";

export function releaseFiles(output, mark) {
  return {
    importXml: { name: evaluationFilename("moodle_import.xml", mark), contents: output.importXml },
    receipt: { name: evaluationFilename("moodle_receipt.csv", mark), contents: markReceiptCsv(moodleReceiptCsv(output.receipt), mark) },
  };
}

export function reviewReceiptFile(receipt, mark) {
  return {
    name: evaluationFilename("campus_review_receipt.json", mark),
    contents: JSON.stringify(markReviewReceipt(receipt, mark), null, 2) + "\n",
  };
}
