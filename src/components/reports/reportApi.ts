import axios from "axios";
import { DownloadFormat, ReportFilters, ReportRecord, ReportRow, ReportType } from "./reportTypes";

const getReportsApiBaseUrl = () => {
    const baseUrl = process.env.REACT_APP_API_BASE_URL?.trim().replace(/\/+$/, "");
    if (!baseUrl) {
        throw new Error("REACT_APP_API_BASE_URL is not configured.");
    }
    return baseUrl;
};

const getReportRequestHeaders = () => {
    const token = localStorage.getItem("token");
    if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
    }

    return {
        "client-type": "2",
        timestamp: `${Date.now()}`,
        signature: `jwt ${token}`,
        Pragma: "no-cache",
        "Cache-Control": "no-cache, no-store",
        Expires: "0",
    };
};

const inFlightReportRequests = new Map<string, Promise<ReportRow[]>>();
const inFlightBapIdsRequests = new Map<string, Promise<string[]>>();

const toLocalDateInput = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

export const getInitialFilters = (): ReportFilters => {
    const today = new Date();
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    return {
        fromDate: toLocalDateInput(monthStart),
        toDate: toLocalDateInput(today),
    };
};

export const getFilterDefaultValue = (defaultValue?: string) => {
    const defaults = getInitialFilters();
    if (defaultValue === "today") {
        return defaults.toDate;
    }
    if (defaultValue === "startOfMonth") {
        return defaults.fromDate;
    }
    return defaultValue || "";
};

export const getErrorMessage = (error: unknown) =>
    axios.isAxiosError(error)
        ? error.message
        : error instanceof Error
            ? error.message
            : "An unexpected error occurred.";

export const fetchReport = async (type: ReportType, params: ReportFilters) => {
    const requestKey = JSON.stringify([
        type,
        Object.entries(params).sort(([left], [right]) => left.localeCompare(right)),
    ]);
    const existingRequest = inFlightReportRequests.get(requestKey);
    if (existingRequest) {
        return existingRequest;
    }

    const request = axios
        .get<ReportRecord[] | { data: ReportRecord[] }>(
            `${getReportsApiBaseUrl()}/dashboard/${type}/data`,
            {
                params,
                headers: getReportRequestHeaders(),
            }
        )
        .then((response) => {
            const records = Array.isArray(response.data) ? response.data : response.data?.data;
            if (!Array.isArray(records)) {
                throw new Error("The report API returned an unexpected response.");
            }

            return records.map((record, index): ReportRow => ({
                ...record,
                id: `${record.transactionId || record.messageId || "report-row"}-${index}`,
            }));
        });
    inFlightReportRequests.set(requestKey, request);
    const clearRequest = () => {
        if (inFlightReportRequests.get(requestKey) === request) {
            inFlightReportRequests.delete(requestKey);
        }
    };
    void request.then(clearRequest, clearRequest);
    return request;
};

export const fetchBapIds = (): Promise<string[]> => {
    const baseUrl = getReportsApiBaseUrl();
    const headers = getReportRequestHeaders();
    const requestKey = `${baseUrl}:${headers.signature}`;
    const existingRequest = inFlightBapIdsRequests.get(requestKey);
    if (existingRequest) {
        return existingRequest;
    }

    const request = axios.get<unknown>(
        `${baseUrl}/dashboard/recon/bap-ids`,
        { headers }
    ).then((response) => {
        const payload = response.data;
        const records = Array.isArray(payload)
            ? payload
            : payload && typeof payload === "object"
                ? ("data" in payload ? payload.data : "bapIds" in payload ? payload.bapIds : undefined)
                : undefined;

        if (!Array.isArray(records)) {
            throw new Error("The BAP ID API returned an unexpected response.");
        }

        const bapIds = records.map((record) => {
            const bapId =
                typeof record === "string"
                    ? record
                    : record && typeof record === "object" && "bapId" in record
                        ? record.bapId
                        : record && typeof record === "object" && "bapID" in record
                            ? record.bapID
                            : undefined;
            if (typeof bapId !== "string") {
                throw new Error("The BAP ID API returned an unexpected response.");
            }
            return bapId.trim();
        });

        return Array.from(new Set(bapIds.filter(Boolean)));
    });
    inFlightBapIdsRequests.set(requestKey, request);
    const clearRequest = () => {
        if (inFlightBapIdsRequests.get(requestKey) === request) {
            inFlightBapIdsRequests.delete(requestKey);
        }
    };
    void request.then(clearRequest, clearRequest);
    return request;
};

const getFileName = (contentDisposition: string | undefined, fallback: string) => {
    const match = contentDisposition?.match(/filename\*?=(?:UTF-8''|")?([^";]+)/i);
    return match?.[1] ? decodeURIComponent(match[1].replace(/"$/, "")) : fallback;
};

export const downloadReport = async (
    type: ReportType,
    params: ReportFilters,
    dateRange: { from: string; to: string },
    format: DownloadFormat
) => {
    const response = await axios.get<Blob>(
        `${getReportsApiBaseUrl()}/dashboard/${type}/download`,
        {
            params: { ...params, format },
            responseType: "blob",
            headers: getReportRequestHeaders(),
        }
    );
    const fallbackName =
        `${type}-report-${dateRange.from}-to-${dateRange.to}.${format === "excel" ? "xlsx" : "pdf"}`;
    const fileName = getFileName(response.headers["content-disposition"], fallbackName);
    const objectUrl = URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
};
