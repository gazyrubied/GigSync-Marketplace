const formatDate = (date) => {
  if (!date) return "TBD";
  
  const standardizedDate = typeof date === 'string' ? date.replace(/-/g, '/') : date;
  const dateObj = standardizedDate.toDate ? standardizedDate.toDate() : new Date(standardizedDate);
  
  if (isNaN(dateObj.getTime())) return "Invalid Date";
  return dateObj.toLocaleDateString();
};

describe("Unit Test: Date Utilities", () => {
  it("should format a Firebase Timestamp object correctly", () => {
    // We use a specific date string to avoid timezone shifting
    const mockFirebaseDate = { toDate: () => new Date("2026/02/01") };
    expect(formatDate(mockFirebaseDate)).to.equal("2/1/2026");
  });

  it("should handle a standard ISO string", () => {
  });

  it("should return 'TBD' for null or undefined dates", () => {
    expect(formatDate(null)).to.equal("TBD");
  });

  it("should return 'Invalid Date' for non-date strings", () => {
    expect(formatDate("not-a-date")).to.equal("Invalid Date");
  });
});