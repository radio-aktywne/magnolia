import { msg } from "@lingui/core/macro";
import {
  ActionIcon,
  Group,
  Table,
  Text,
  Tooltip,
  useMantineTheme,
} from "@mantine/core";
import prettyBytes from "pretty-bytes";
import { useCallback, useState } from "react";
import { TbDownload, TbTrash } from "react-icons/tb";
import slugify from "slugify";

import type { RecordingItemInput } from "./types";

import { dayjs } from "../../../../../../common/dates/vars/dayjs";
import { useLocalization } from "../../../../../../isomorphic/localization/hooks/use-localization";

export function RecordingItem({
  event,
  onDelete,
  recording,
}: RecordingItemInput) {
  const [deleting, setDeleting] = useState(false);

  const { localization } = useLocalization();
  const theme = useMantineTheme();

  const handleDelete = useCallback(async () => {
    if (deleting || !onDelete) return;

    setDeleting(true);

    try {
      await onDelete();
    } finally {
      setDeleting(false);
    }
  }, [deleting, onDelete]);

  const title = event.show ? event.show.title : event.id;
  const downloadLabel = localization.localize(msg({ message: "Download" }));
  const deleteLabel = localization.localize(msg({ message: "Delete" }));

  return (
    <Table.Tr>
      <Table.Td>
        <Text fw="bold" inherit={true} lineClamp={1}>
          {title}
        </Text>
      </Table.Td>
      <Table.Td>
        {dayjs
          .tz(recording.start, event.timezone)
          .locale(localization.locale)
          .local()
          .format("dd l, LT")}
      </Table.Td>
      <Table.Td>
        {prettyBytes(recording.length, { locale: localization.locale })}
      </Table.Td>
      <Table.Td>
        <Group gap={0} justify="flex-end" wrap="nowrap">
          <Tooltip label={downloadLabel}>
            <ActionIcon
              aria-label={downloadLabel}
              component="a"
              download={`${slugify(title)}_${dayjs.tz(recording.start, event.timezone).utc().format("YYYYMMDDTHHmmss[Z]")}`}
              href={`/api/recordings/${event.id}/${recording.start}`}
            >
              <TbDownload />
            </ActionIcon>
          </Tooltip>
          <Tooltip label={deleteLabel}>
            <ActionIcon
              aria-label={deleteLabel}
              color={theme.other.colors.error}
              disabled={deleting}
              onClick={handleDelete}
            >
              <TbTrash />
            </ActionIcon>
          </Tooltip>
        </Group>
      </Table.Td>
    </Table.Tr>
  );
}
