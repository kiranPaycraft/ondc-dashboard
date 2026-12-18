jest.mock("axios", () => ({
    __esModule: true,
    default: {
        get: jest.fn(),
        post: jest.fn(),
    },
}));

import axios from "axios";
import { fetchComplaintDetails } from "./ComplaintDetailsFetch";

afterEach(() => {
    jest.restoreAllMocks();
    localStorage.removeItem("token");
});

test("deduplicates concurrent OnIssue requests", async () => {
    localStorage.setItem("token", "test-token");
    const complaints = [{ issueId: "issue-1" }];
    const getRequest = jest.spyOn(axios, "get").mockResolvedValue({ data: complaints } as never);

    const [firstResult, secondResult] = await Promise.all([
        fetchComplaintDetails(),
        fetchComplaintDetails(),
    ]);

    expect(getRequest).toHaveBeenCalledTimes(1);
    expect(firstResult).toEqual(complaints);
    expect(secondResult).toEqual(firstResult);

    await fetchComplaintDetails();
    expect(getRequest).toHaveBeenCalledTimes(2);
});
