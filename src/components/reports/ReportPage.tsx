import { useEffect, useState } from "react";
import {
    Alert,
    Autocomplete,
    Box,
    Button,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import {
    downloadReport,
    fetchBapIds,
    fetchReport,
    getFilterDefaultValue,
    getErrorMessage,
} from "./reportApi";
import {
    DateRangeValidation,
    DownloadFormat,
    ReportColumn,
    ReportFilter,
    ReportFilters,
    ReportRow,
    ReportType,
} from "./reportTypes";

interface ReportPageProps {
    title: string;
    type: ReportType;
    columns: ReportColumn[];
    filters: ReportFilter[];
    dateRange?: DateRangeValidation;
}

const getFilterValues = (filterDefinitions: ReportFilter[]): ReportFilters =>
    Object.fromEntries(
        filterDefinitions.map((filter) => [filter.key, getFilterDefaultValue(filter.defaultValue)])
    );

const getRequestParams = (values: ReportFilters, filterDefinitions: ReportFilter[]) =>
    Object.fromEntries(
        filterDefinitions
            .map((filter) => [filter.queryParam, values[filter.key]?.trim() || ""])
            .filter(([, value]) => value !== "")
    );

const ReportPage: React.FC<ReportPageProps> = ({
    title,
    type,
    columns,
    filters: filterDefinitions,
    dateRange,
}) => {
    const [filters, setFilters] = useState<ReportFilters>(() => getFilterValues(filterDefinitions));
    const [appliedFilters, setAppliedFilters] = useState<ReportFilters>(() => getFilterValues(filterDefinitions));
    const [rows, setRows] = useState<ReportRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [bapIds, setBapIds] = useState<string[]>([]);
    const [bapIdsLoading, setBapIdsLoading] = useState(false);
    const [bapIdsError, setBapIdsError] = useState<string | null>(null);
    const [downloading, setDownloading] = useState<DownloadFormat | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!filterDefinitions.some((filter) => filter.type === "bapId")) {
            return;
        }

        let active = true;
        const loadBapIds = async () => {
            setBapIdsLoading(true);
            setBapIdsError(null);
            try {
                const options = await fetchBapIds();
                if (active) {
                    setBapIds(options);
                }
            } catch (requestError) {
                if (active) {
                    setBapIdsError(`Unable to load BAP IDs: ${getErrorMessage(requestError)}`);
                }
            } finally {
                if (active) {
                    setBapIdsLoading(false);
                }
            }
        };
        void loadBapIds();
        return () => {
            active = false;
        };
    }, [filterDefinitions]);

    useEffect(() => {
        let active = true;
        const loadReport = async () => {
            setLoading(true);
            setError(null);
            try {
                const reportRows = await fetchReport(
                    type,
                    getRequestParams(appliedFilters, filterDefinitions)
                );
                if (active) {
                    setRows(reportRows);
                }
            } catch (requestError) {
                if (active) {
                    setRows([]);
                    setError(`Unable to load the report: ${getErrorMessage(requestError)}`);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };
        void loadReport();
        return () => {
            active = false;
        };
    }, [appliedFilters, filterDefinitions, type]);

    const handleFilterChange =
        (field: keyof ReportFilters) => (event: React.ChangeEvent<HTMLInputElement>) => {
            setFilters((current) => ({ ...current, [field]: event.target.value }));
        };

    const handleApplyFilters = () => {
        if (dateRange) {
            const fromDate = filters[dateRange.fromKey];
            const toDate = filters[dateRange.toKey];
            if (!fromDate || !toDate) {
                setError("Select both a From Date and a To Date.");
                return;
            }
            if (fromDate > toDate) {
                setError("From Date must be on or before To Date.");
                return;
            }
        }
        setError(null);
        setAppliedFilters({ ...filters });
    };

    const handleDownload = async (format: DownloadFormat) => {
        setDownloading(format);
        setError(null);
        try {
            const dateValues = dateRange
                ? {
                    from: appliedFilters[dateRange.fromKey],
                    to: appliedFilters[dateRange.toKey],
                }
                : { from: "", to: "" };
            await downloadReport(
                type,
                getRequestParams(appliedFilters, filterDefinitions),
                dateValues,
                format
            );
        } catch (downloadError) {
            setError(`Unable to download the report: ${getErrorMessage(downloadError)}`);
        } finally {
            setDownloading(null);
        }
    };

    return (
        <Box sx={{ px: { xs: 2, md: 5 }, mr: { xs: 2, md: 5 }, mt: 5 }}>
            <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
                {title}
            </Typography>
            <Stack
                direction={{ xs: "column", md: "row" }}
                spacing={2}
                alignItems={{ xs: "stretch", md: "center" }}
                sx={{ mb: 2 }}
            >
                {filterDefinitions.map((filter) => (
                    filter.type === "bapId" ? (
                        <Autocomplete
                            key={filter.key}
                            options={bapIds}
                            value={filters[filter.key] || null}
                            onChange={(_, value) =>
                                setFilters((current) => ({ ...current, [filter.key]: value || "" }))
                            }
                            loading={bapIdsLoading}
                            size="small"
                            sx={filter.minWidth ? { minWidth: { md: filter.minWidth } } : undefined}
                            renderInput={(params) => (
                                <TextField {...params} label={filter.label} />
                            )}
                        />
                    ) : (
                        <TextField
                            key={filter.key}
                            label={filter.label}
                            type={filter.type}
                            value={filters[filter.key] || ""}
                            onChange={handleFilterChange(filter.key)}
                            InputLabelProps={filter.type === "date" ? { shrink: true } : undefined}
                            size="small"
                            sx={filter.minWidth ? { minWidth: { md: filter.minWidth } } : undefined}
                        />
                    )
                ))}
                <Button variant="contained" onClick={handleApplyFilters} disabled={loading}>
                    Apply Filters
                </Button>
            </Stack>
            <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                <Button
                    variant="outlined"
                    onClick={() => void handleDownload("excel")}
                    disabled={loading || downloading !== null}
                >
                    {downloading === "excel" ? "Preparing Excel..." : "Download Excel"}
                </Button>
                {/* <Button
                    variant="outlined"
                    onClick={() => void handleDownload("pdf")}
                    disabled={loading || downloading !== null}
                >
                    {downloading === "pdf" ? "Preparing PDF..." : "Download PDF"}
                </Button> */}
            </Stack>
            {bapIdsError && <Alert severity="error" sx={{ mb: 2 }}>{bapIdsError}</Alert>}
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            <Box sx={{ height: 560, width: "100%", backgroundColor: "#fff", borderRadius: 1 }}>
                <DataGrid
                    rows={rows}
                    columns={columns}
                    loading={loading}
                    initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                    pageSizeOptions={[10, 25, 50]}
                />
            </Box>
        </Box>
    );
};

export default ReportPage;
