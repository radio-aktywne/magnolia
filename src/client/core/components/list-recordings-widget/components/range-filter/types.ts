export type RangeFilterInput = {
  defaultRange?: [string, string] | null;
  onRangeChange?: (range: [string, string] | null) => void;
};
