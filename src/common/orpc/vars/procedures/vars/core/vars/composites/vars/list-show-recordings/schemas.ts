import * as z from "zod";

import {
  ShowsIdGetRequestSchema,
  ShowsModelsEventSchema,
  ShowsModelsShowSchema,
} from "../../../../../../../../../apis/beaver/schemas";
import {
  ListOrderSchema,
  RecordingSchema,
} from "../../../../../../../../../apis/gecko/schemas";

export const Schemas = {
  Input: z.object({
    after: z.iso.datetime({ local: true }).optional(),
    before: z.iso.datetime({ local: true }).optional(),
    limit: z.number().int().nonnegative().nullable().default(10),
    offset: z.number().int().nonnegative().default(0),
    order: ListOrderSchema.default("desc"),
    show: ShowsIdGetRequestSchema.shape.path.shape.id.nullish(),
  }),
  Output: z.object({
    count: z.number().int().nonnegative(),
    results: z.array(
      z.object({
        event: z.object({
          ...ShowsModelsEventSchema.omit({ show: true }).shape,
          show: ShowsModelsShowSchema.omit({ events: true }).nullable(),
        }),
        recording: z.object({
          etag: z.string(),
          length: z.coerce.number(),
          modified: z.string(),
          start: RecordingSchema.shape.start,
          type: z.string(),
        }),
      }),
    ),
  }),
};
