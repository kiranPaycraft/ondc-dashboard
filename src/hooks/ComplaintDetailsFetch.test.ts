jest.mock("axios", () => ({
    __esModule: true,
    default: {
        get: jest.fn(),
        post: jest.fn(),
    },
}));

import axios from "axios";
import { fetchComplaints } from "./ComplaintDetailsFetch";

test("deduplicates concurrent OnIssue requests", async () => {
    const getRequest = jest
        .spyOn(axios, "get")
        .mockResolvedValue({ data: [] } as never);

    const [firstResult, secondResult] = await Promise.all([
        fetchComplaints("test-token"),
        fetchComplaints("test-token"),
    ]);

    expect(getRequest).toHaveBeenCalledTimes(1);
    expect(firstResult).toEqual([]);
    expect(secondResult).toEqual(firstResult);

    await fetchComplaints("test-token");
    expect(getRequest).toHaveBeenCalledTimes(2);
});
