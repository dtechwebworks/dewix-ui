import type {
  AutocompleteMatchMode,
  AutocompleteSuggestion,
  AutocompleteSuggestionItem,
} from "./Autocomplete.types.js";

export function normalizeSuggestion(
  item: AutocompleteSuggestion
): AutocompleteSuggestionItem {
  if (typeof item === "string") {
    return { label: item, value: item };
  }
  return item;
}

export function normalizeSuggestions(
  items: AutocompleteSuggestion[]
): AutocompleteSuggestionItem[] {
  return items.map(normalizeSuggestion);
}

export interface FilterSuggestionsOptions {
  matchMode?: AutocompleteMatchMode;
  filterSuggestion?: (
    suggestion: AutocompleteSuggestionItem,
    inputValue: string
  ) => boolean;
  maxSuggestions?: number;
}

export function filterSuggestions(
  items: AutocompleteSuggestionItem[],
  inputValue: string,
  options: FilterSuggestionsOptions
): AutocompleteSuggestionItem[] {
  const {
    matchMode = "contains",
    filterSuggestion,
    maxSuggestions,
  } = options;

  let filtered: AutocompleteSuggestionItem[];

  if (filterSuggestion) {
    filtered = items.filter((item) => filterSuggestion(item, inputValue));
  } else if (matchMode === "none") {
    filtered = items;
  } else {
    const query = inputValue.trim().toLowerCase();
    if (!query) {
      filtered = items;
    } else if (matchMode === "startsWith") {
      filtered = items.filter((item) =>
        item.label.toLowerCase().startsWith(query)
      );
    } else {
      filtered = items.filter(
        (item) =>
          item.label.toLowerCase().includes(query) ||
          (item.description && item.description.toLowerCase().includes(query))
      );
    }
  }

  if (typeof maxSuggestions === "number" && maxSuggestions >= 0) {
    return filtered.slice(0, maxSuggestions);
  }
  return filtered;
}
