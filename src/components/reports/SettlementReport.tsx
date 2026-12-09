import ReportPage from "./ReportPage";
import { DateRangeValidation, ReportColumn, ReportFilter } from "./reportTypes";

const columns: ReportColumn[] = [
    { field: "bapId", headerName: "BAP ID", minWidth: 220, flex: 1 },
    { field: "messageId", headerName: "Message ID", minWidth: 220, flex: 1 },
    { field: "orderId", headerName: "Order ID", minWidth: 180, flex: 1 },
    { field: "transactionId", headerName: "Transaction ID", minWidth: 200, flex: 1 },
    { field: "transactionStatus", headerName: "Transaction Status", minWidth: 170, flex: 1 },
    { field: "baseFare", headerName: "Base Fare", minWidth: 120 },
    { field: "createdDate", headerName: "Created Date", minWidth: 180 },
    { field: "ticketNumber", headerName: "Ticket Number", minWidth: 160 },
    { field: "itemCount", headerName: "Item Count", minWidth: 110 },
    { field: "settlementStatus", headerName: "Settlement Status", minWidth: 170, flex: 1 },
    { field: "invoiceNo", headerName: "Invoice Number", minWidth: 180, flex: 1 },
    { field: "settlementReferenceNo", headerName: "Settlement Reference Number", minWidth: 220, flex: 1 },
    { field: "differentAmount", headerName: "Different Amount", minWidth: 150, flex: 1 },
    { field: "settlementAmount", headerName: "Settlement Amount", minWidth: 160, flex: 1 },
    { field: "settlementTransactionDate", headerName: "Settlement Transaction Date", minWidth: 200, flex: 1 }
];

const filters: ReportFilter[] = [
    { key: "fromDate", label: "From Date", type: "date", queryParam: "fromDate", defaultValue: "startOfMonth", minWidth: 180 },
    { key: "toDate", label: "To Date", type: "date", queryParam: "toDate", defaultValue: "today", minWidth: 180 },
    { key: "bapId", label: "BAP ID", type: "bapId", queryParam: "bapId", minWidth: 220 },
    { key: "orderId", label: "Order ID", type: "text", queryParam: "orderId", minWidth: 200 },
    { key: "transactionId", label: "Transaction ID", type: "text", queryParam: "transactionId", minWidth: 220, breakBefore: true },
    { key: "settlementStatus", label: "Settlement Status", type: "text", queryParam: "settlementStatus", minWidth: 180 }
];

const dateRange: DateRangeValidation = { fromKey: "fromDate", toKey: "toDate" };

const SettlementReport = () => (
    <ReportPage
        title="Settlement Report"
        type="recon"
        columns={columns}
        filters={filters}
        dateRange={dateRange}
        equalFilterWidths
    />
);

export default SettlementReport;
