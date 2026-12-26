/** One element chip in the hub filter rail, with its component page link. */
export type HubElement = {
  component: string;
  href: string;
};

/** One element's use inside a pattern card: component name and role copy. */
export type HubPatternElement = {
  component: string;
  role: string;
};

/** One pattern card in the hub, reduced to serializable strings. */
export type HubPattern = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  href: string;
  elements: HubPatternElement[];
};

/** Localized hub copy and message templates the client lens renders. */
export type HubCopy = {
  patternList: { heading: string; lead: string };
  elementList: { heading: string; lead: string };
  labels: {
    openPatternAria: string;
    filterAll: string;
    filterGroupAria: string;
    showingAll: string;
    showingFiltered: string;
    componentPageLink: string;
    openComponentAria: string;
    elementsHeading: string;
    roleInPattern: string;
  };
};

/** Serializable payload passed from the server hub view to the client lens. */
export type AiPatternHubData = {
  patterns: HubPattern[];
  elements: HubElement[];
  copy: HubCopy;
};
