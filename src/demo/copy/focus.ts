/** Focus page strings: one law read beside other law, cases, and guidance. */
export const focus = {
  heading: "One Law, Many Issues",
  help: "A page of passages, questions, and searches about one enacted law. Opening it sends no search.",
  open: (shortTitle: string) => `Read about ${shortTitle}`,
  back: (shortTitle: string) => `Back to the ${shortTitle} page`,
  close: "Close this page",
  limits:
    "A reading guide, not legal advice. Policy Sentinel chose these passages by hand, and they are not a full summary of the law. The questions are open questions, not findings. Nothing here says what the law means for any Tribe, treaty, or project.",
  copyLink: "Copy link to this page",
  copied: "Link copied.",
  copyFailed: (url: string) => `The link was not copied. Copy it here: ${url}`,
  topics: "Topics",
  passages: (count: number) =>
    `${count} ${count === 1 ? "passage" : "passages"}`,
  questions: "Questions to Take to Counsel",
  searches: "Search the Official Sources",
  searchLaw: (shortTitle: string) =>
    `Search ${shortTitle}: bills, notices, and court opinions`,
  read: (day: string) => `read ${day}`,
  dates: "Dates",
  datesHelp:
    "Some dates are stated by the source. Others were counted from the date of enactment and are marked. Check each at the source.",
  counted: "counted from enactment",
  reading: "Analysis and Statements",
  readingHelp:
    "Each is its publisher's own work or position. Linking one endorses no position.",
} as const;
