import { GridColDef } from "@mui/x-data-grid";

export type ReportType = "recon" | "transaction";
export type DownloadFormat = "excel" | "pdf";

export type ReportFilters = {
    [key: string]: string;
};

export type ReportFilter = {
    key: string;
    label: string;
    type: "date" | "text" | "bapId";
    queryParam: string;
    defaultValue?: "today" | "startOfMonth" | string;
    minWidth?: number;
    breakBefore?: boolean;
};

export type DateRangeValidation = {
    fromKey: string;
    toKey: string;
};

export type ReportRecord = {
    bapID?: string | null;
    messageId?: string | null;
    orderId?: string | null;
    transactionId?: string | null;
    transactionStatus?: string | null;
    baseFare?: string | number | null;
    createdDate?: string | null;
    ticketNumber?: string | null;
    itemCount?: string | number | null;
};

export type ReportRow = ReportRecord & { id: string };
export type ReportColumn = GridColDef<ReportRow>;
