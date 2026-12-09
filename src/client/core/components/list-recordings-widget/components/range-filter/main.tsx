import { msg } from "@lingui/core/macro";
import { DatePickerInput } from "@mantine/dates";
import { useCallback } from "react";
import { TbCalendar } from "react-icons/tb";

import type { RangeFilterInput } from "./types";

import { useLocalization } from "../../../../../../isomorphic/localization/hooks/use-localization";

export function RangeFilter({ defaultRange, onRangeChange }: RangeFilterInput) {
  const { localization } = useLocalization();

  const handleRangeChange = useCallback(
    ([start, end]: [null | string, null | string]) => {
      if (!start && !end) onRangeChange?.(null);
      if (start && end) onRangeChange?.([start, end]);
    },
    [onRangeChange],
  );

  return (
    <DatePickerInput
      allowSingleDateInRange={true}
      clearable={true}
      defaultValue={defaultRange ?? [null, null]}
      flex={1}
      highlightToday={true}
      leftSection={<TbCalendar />}
      leftSectionPointerEvents="none"
      maxDate={new Date()}
      onChange={handleRangeChange}
      placeholder={localization.localize(msg({ message: "All dates" }))}
      type="range"
      valueFormat="LL"
    />
  );
}
