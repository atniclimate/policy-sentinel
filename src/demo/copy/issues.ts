/**
 * Issues pane. Two things share it, and each has its own name on the page: a
 * listed issue is a subject in the reviewed table; a flagged passage is
 * wording an automated rule picked out of one document.
 */

/** The most passages one word rule returns (src/demo/rules.ts); a test holds the two together. */
export const PASSAGES_PER_RULE = 6;

export const issues = {
  noTextForSource:
    "The demo does not read the text of this source, so no passages or citations were checked. That says nothing about what the document contains. It can still be cited.",
  readingText: "Reading the official text.",
  issuesTitle: "Issues and Passages",

  /** The column with no document open. */
  whatIsAnIssue:
    "An issue is a policy subject, such as Section 106 consultation, that Policy Sentinel lists with official citations or bill sections to look up. It is a subject to look up, not a problem found. Whether an issue matters to a Nation is for that Nation to decide.",
  comesUp:
    "A name or citation typed in Search terms, such as Section 106 or 36 CFR 800, brings up the issues listed with it.",
  matchedTitle: "Matched by Citation or Name",
  /** One matched entry's reason, from the search itself. */
  namedInSearch: (named: string) => `${named}, named in the search`,
  /** A listed name in results' titles (D-203). */
  namedInTitles: (name: string, results: number) =>
    `${name}, in the title of ${results} ${results === 1 ? "result" : "results"}`,
  matchedHelp:
    "A shared citation or name does not show what a result means for an issue or for any Tribe.",
  /** `typed`: a search the person typed, whose own citations were compared too. */
  matchedNone: (typed: boolean) =>
    `No citation or name matched a listed issue or bill. The page compared ${typed ? "the names and citations in the search, and " : ""}the titles, CFR parts, dockets, RINs, bill numbers, and Federal Register document numbers of the loaded results.${typed ? " A bill number in the search counts only with its Congress, such as H.R. 2347 119th Congress." : ""} The documents were not read, so a listed issue may still be involved.`,
  /** Every result came from a name search, and none of those is compared (safeguard 1). */
  matchedNames:
    "Results found only by a name search are not compared with the listed issues.",
  matchedPartly:
    "At least one source did not answer, so its results were not compared.",
  listedTitle: "Listed Issues",
  billsTitle: "Bills and Laws",
  /** In Results, where a phone shows no third column. */
  matchedLine: "In the list of issues:",
  showInIssues: "Show in Issues",

  /** The By Issue mode: a list to choose from, and what was chosen. */
  picker: {
    title: "Choose Issues",
    findLabel: "Find an issue",
    findHelp:
      "A name, a citation, or a topic, such as NAGPRA, 36 CFR 800, or cultural. The list shortens with each letter; Enter chooses the last one left. Choosing sends nothing and is not saved.",
    quick: (law: string) => `Narrow the list to ${law}`,
    shown: (count: number, all: number) =>
      count === all
        ? `${all} issues, bills, and laws listed.`
        : `${count} of ${all} listed.`,
    draftHelp: "Draft marks an entry that ATNI Climate has not reviewed yet.",
    noneShown:
      "No listed issue matches these words. This list is short and incomplete. Research searches the sources by any words.",
    themes: {
      sovereignty: "Tribal Sovereignty",
      environment: "Environmental Protection",
      cultural: "Cultural Sites Protection",
      resources: "Resource Management",
    },
    otherTheme: "Other Listed Issues",
    /** Beside an issue: "BAAJA sections 1202, 2301", or "34 BAAJA sections" for a long list. */
    sections: (law: string, count: number, numbers: string) =>
      numbers
        ? `${law} ${count === 1 ? "section" : "sections"} ${numbers}`
        : `${count} ${law} sections`,
    chosenTitle: "Chosen Issues",
    noneChosen:
      "No issue is chosen yet. Choose one or more from the list to see their citations here. Each has its own search button.",
    help: "Choosing sends nothing. Each chosen issue or bill has its own search button. It runs a set of searches that Policy Sentinel chose by hand, each sent to the source named in Results, and replaces the results.",
    showChosen: (count: number) => `Show chosen issues (${count})`,
    emptyResults:
      "Choose an issue, then press its search button. Results appear here.",
  },
  /** In the Search pane, on a layout that hides the third column. */
  openList: "Open the list of issues, bills, and laws",

  /** The column with a document open. */
  backToIssues: "Back to issues",
  citedTitle: "Listed Issues in This Document",
  citedAt: (citation: string, places: number) =>
    `${citation}, cited at ${places} ${places === 1 ? "place" : "places"}`,
  inTitle: (name: string) => `${name}, in the title`,
  citedHelp:
    "Matched by the citations in the text and by names in the title. It does not show what this document means for an issue.",
  citedNone:
    "No citation read in this text, and no name in its title, is listed with an issue. Names in the text itself, executive orders, bill numbers, dockets, and RINs in the text are not compared, so this does not show that no listed issue is involved.",
  /** The page keeps a limited number of citations per text, and withholds some. */
  citedPartly:
    "Some citations in this text were not returned to the page, so this list and its counts may be incomplete.",
  citedSearchHelp:
    "The search button in an entry closes this document and replaces the results. It runs a set of searches that Policy Sentinel chose by hand, each sent to the source named in Results, whether or not that source is checked.",
  passagesTitle: "Flagged Passages",
  issuesNote:
    "Automated word rules pick the flagged passages. A flag marks wording to read, not a problem found, and it is not a reviewed finding. An absence check is labeled a rule assessment. Each flag names its rule and says what it cannot show.",
  passageCount: (count: number) =>
    count >= PASSAGES_PER_RULE
      ? `first ${PASSAGES_PER_RULE} shown; the text may hold more`
      : String(count),
  /** Names the document, so opening another one is announced. No count: a rule stops at its limit. */
  issuesReady: (title: string) => `Official text read for ${title}.`,
  savedTextNote: (retrievedAt: string) =>
    `Showing the text saved with this citation, retrieved ${retrievedAt}. Remove the citation and add it again to read a new version; removing also clears its notes and selections.`,
  noIssues:
    "The word rules flagged no passage in this text. That is not a finding about the document.",
  includeAll: "Include all in PDF",
  addFirst: "Add this document to My Citations first.",
  assessmentLead: "Rule assessment:",
  whyFlagged: "Why this was flagged",
  ruleLabel: "Rule",
  limitLabel: "What this cannot show",
  checkLabel: "What to check next",
  locatorLabel: "Where in the text",
  includeInPdf: "Include in PDF",
  issueNote: "Note on this passage",
  receiptTitle: "How this text was read",
  readLabel: "Text read from",
  receiptLabel: "Receipt",
  receiptNote: (bytes: number) =>
    `Fingerprint of the ${bytes.toLocaleString("en-US")} bytes retrieved, so the same text can be checked again.`,
  retrieved: (retrievedAt: string) => `Retrieved ${retrievedAt}.`,
  engineLabel: "Read by",
  engineText: (parser: string, version: string, rules: string) =>
    `Policy Sentinel text extractor (${parser} ${version}) and ${rules}`,
  configLabel: "Parser configuration SHA-256:",
} as const;
