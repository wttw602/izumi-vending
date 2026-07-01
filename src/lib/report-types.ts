// 'use server' ファイルは async 関数しかexportできないため、
// 報告アクションの状態型・初期値はここに分離する。
export type ReportState = {
  status: "idle" | "success" | "error" | "rate_limited";
  message: string;
};

export const initialReportState: ReportState = { status: "idle", message: "" };
