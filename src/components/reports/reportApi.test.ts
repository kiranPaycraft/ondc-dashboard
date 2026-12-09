jest.mock("axios", () => ({
    __esModule: true,
    default: {
        get: jest.fn(),
        isAxiosError: jest.fn(),
    },
}));

import axios from "axios";
import { fetchBapIds, fetchReport } from "./reportApi";

const originalApiBaseUrl = process.env.REACT_APP_API_BASE_URL;

afterEach(() => {
    jest.restoreAllMocks();
    localStorage.removeItem("token");
    if (originalApiBaseUrl === undefined) {
        delete process.env.REACT_APP_API_BASE_URL;
    } else {
        process.env.REACT_APP_API_BASE_URL = originalApiBaseUrl;
    }
});

test("deduplicates concurrent report requests with equivalent filters", async () => {
    process.env.REACT_APP_API_BASE_URL = "https://api.example.com";
    localStorage.setItem("token", "test-token");
    const getRequest = jest
        .spyOn(axios, "get")
        .mockResolvedValue({ data: [{ transactionId: "transaction-1" }] } as never);
    const filters = { fromDate: "2026-11-01", toDate: "2026-11-09" };

    const [firstResult, secondResult] = await Promise.all([
        fetchReport("recon", filters),
        fetchReport("recon", { toDate: filters.toDate, fromDate: filters.fromDate }),
    ]);

    expect(getRequest).toHaveBeenCalledTimes(1);
    expect(firstResult).toEqual(secondResult);

    await fetchReport("recon", filters);
    expect(getRequest).toHaveBeenCalledTimes(2);
});

test("loads and normalizes BAP IDs from the recon endpoint", async () => {
    process.env.REACT_APP_API_BASE_URL = "https://api.example.com";
    localStorage.setItem("token", "test-token");
    const getRequest = jest
        .spyOn(axios, "get")
        .mockResolvedValue({
            data: [{ bapId: "provider.example" }, { bapID: "another.example" }, "provider.example"],
        } as never);

    await expect(fetchBapIds()).resolves.toEqual(["provider.example", "another.example"]);
    expect(getRequest).toHaveBeenCalledWith(
        "https://api.example.com/dashboard/recon/bap-ids",
        expect.objectContaining({
            headers: expect.objectContaining({ signature: "jwt test-token" }),
        })
    );
});

test("deduplicates concurrent BAP ID requests", async () => {
    process.env.REACT_APP_API_BASE_URL = "https://api.example.com";
    localStorage.setItem("token", "test-token");
    const getRequest = jest
        .spyOn(axios, "get")
        .mockResolvedValue({ data: ["provider.example"] } as never);

    const [firstResult, secondResult] = await Promise.all([
        fetchBapIds(),
        fetchBapIds(),
    ]);

    expect(getRequest).toHaveBeenCalledTimes(1);
    expect(firstResult).toEqual(["provider.example"]);
    expect(secondResult).toEqual(firstResult);

    await fetchBapIds();
    expect(getRequest).toHaveBeenCalledTimes(2);
});
