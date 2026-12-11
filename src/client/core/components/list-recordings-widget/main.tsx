"use client";

import { msg } from "@lingui/core/macro";
import { EmptyState, Group, Pagination, Table } from "@mantine/core";
import { PageHeader, Panel } from "@radio-aktywne/ui";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { omitBy } from "es-toolkit/object";
import { isUndefined } from "es-toolkit/predicate";
import { useCallback, useEffect, useMemo } from "react";
import { useDeepCompareMemo } from "use-deep-compare";

import type { ListRecordingsWidgetInput } from "./types";

import { LoadingWidget } from "../../../../common/core/components/generic/loading-widget";
import { dayjs } from "../../../../common/dates/vars/dayjs";
import { createUrl } from "../../../../common/generic/lib/create-url";
import { isOrpcDefinedError } from "../../../../common/orpc/lib/is-orpc-defined-error";
import { useLocalization } from "../../../../isomorphic/localization/hooks/use-localization";
import { useNotifications } from "../../../../isomorphic/notifications/hooks/use-notifications";
import { useDelocalizedPathname } from "../../../../isomorphic/routing/hooks/use-delocalized-pathname";
import { useLocalizedRouter } from "../../../../isomorphic/routing/hooks/use-localized-router";
import { orpcClientSideQueryClient } from "../../../orpc/vars/clients";
import { RangeFilter } from "./components/range-filter";
import { RecordingItem } from "./components/recording-item";
import { ShowFilter } from "./components/show-filter";
import { constants } from "./constants";

export function ListRecordingsWidget({
  from,
  page,
  show,
  to,
}: ListRecordingsWidgetInput) {
  const { router } = useLocalizedRouter();
  const { pathname: path } = useDelocalizedPathname();

  const { localization } = useLocalization();
  const { notifications } = useNotifications();

  const listShowRecordingsInput = useMemo(
    () => ({
      after: from
        ? dayjs(from).startOf("day").utc().format("YYYY-MM-DDTHH:mm:ss")
        : undefined,
      before: to
        ? dayjs(to).endOf("day").utc().format("YYYY-MM-DDTHH:mm:ss")
        : undefined,
      limit: constants.limit,
      offset: (page - 1) * constants.limit,
      order: "desc" as const,
      show: show,
    }),
    [from, page, show, to],
  );

  const listShowRecordingsQuery = useQuery(
    orpcClientSideQueryClient.core.composites.listShowRecordings.queryOptions({
      input: listShowRecordingsInput,
      placeholderData: keepPreviousData,
    }),
  );

  const recordingsDeleteMutation = useMutation(
    orpcClientSideQueryClient.core.recordings.delete.mutationOptions({
      meta: {
        awaits: [
          orpcClientSideQueryClient.core.composites.listShowRecordings.key({
            input: listShowRecordingsInput,
          }),
        ],
      },
    }),
  );

  const count = listShowRecordingsQuery.data?.count;
  const results = listShowRecordingsQuery.data?.results;
  const pages =
    count === undefined
      ? undefined
      : Math.max(1, Math.ceil(count / constants.limit));

  const navigate = useCallback(
    (from?: string, show?: string, to?: string, page?: number) => {
      router.push(
        createUrl({
          path: path,
          query: omitBy(
            { from: from, page: page, show: show, to: to },
            isUndefined,
          ),
        }).url,
      );
    },
    [path, router],
  );

  useEffect(() => {
    if (pages !== undefined && page > pages)
      navigate(from, show ?? undefined, to, pages);
  }, [from, navigate, page, pages, show, to]);

  const handlePageChange = useCallback(
    (page: number) => {
      navigate(from, show ?? undefined, to, page);
    },
    [from, navigate, show, to],
  );

  const handleShowChange = useCallback(
    (show: null | string) => {
      navigate(from, show ?? undefined, to);
    },
    [from, navigate, to],
  );

  const handleRangeChange = useCallback(
    (range: [string, string] | null) => {
      navigate(range?.[0], show ?? undefined, range?.[1]);
    },
    [navigate, show],
  );

  const handleDelete = useCallback(
    async (event: string, start: string) => {
      try {
        await recordingsDeleteMutation.mutateAsync({
          event: event,
          start: start,
        });
      } catch (error) {
        if (isOrpcDefinedError(error) && error.code === "NOT_FOUND") {
          notifications.warning({
            message: msg({ message: "Recording already deleted" }),
          });
          return;
        }

        notifications.error({
          message: msg({ message: "An unexpected error occurred" }),
        });
        throw error;
      }

      notifications.success({
        message: msg({ message: "Recording deleted" }),
      });
    },
    [
      notifications.error,
      notifications.success,
      notifications.warning,
      recordingsDeleteMutation.mutateAsync,
    ],
  );

  const deleteHandlers = useDeepCompareMemo(
    () =>
      results?.map(
        (result) => async () =>
          await handleDelete(result.event.id, result.recording.start),
      ),
    [results, handleDelete],
  );

  return (
    <>
      <PageHeader title={localization.localize(msg({ message: "Archive" }))} />
      <Panel
        color="ra-blue"
        footer={
          pages !== undefined &&
          pages > 1 && (
            <Group justify="center">
              <Pagination
                onChange={handlePageChange}
                total={pages}
                value={page}
              />
            </Group>
          )
        }
        title={
          count === undefined
            ? localization.localize(msg({ message: "Recordings" }))
            : localization.localize(msg({ message: `Recordings · ${count}` }))
        }
        tools={
          <>
            <ShowFilter onShowChange={handleShowChange} show={show} />
            <RangeFilter
              defaultRange={from && to ? [from, to] : null}
              onRangeChange={handleRangeChange}
            />
          </>
        }
      >
        {count === undefined || results === undefined ? (
          <LoadingWidget color="ra-blue" />
        ) : count === 0 ? (
          <EmptyState
            description={
              show || from || to
                ? localization.localize(
                    msg({ message: "No recordings match the filters" }),
                  )
                : undefined
            }
            title={localization.localize(msg({ message: "No recordings" }))}
          />
        ) : (
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>
                  {localization.localize(msg({ message: "Show" }))}
                </Table.Th>
                <Table.Th>
                  {localization.localize(msg({ message: "Date" }))}
                </Table.Th>
                <Table.Th>
                  {localization.localize(msg({ message: "Size" }))}
                </Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {results.map((result, index) => (
                <RecordingItem
                  event={result.event}
                  key={`${result.event.id}-${result.recording.start}`}
                  onDelete={deleteHandlers?.[index]}
                  recording={result.recording}
                />
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Panel>
    </>
  );
}
