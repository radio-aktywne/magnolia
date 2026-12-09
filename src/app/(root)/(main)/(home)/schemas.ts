import * as z from "zod";

export const Schemas = {
  Path: undefined as never,
  Query: z.object({
    from: z.iso.date().optional(),
    page: z.coerce.number().int().positive().default(1),
    show: z.uuidv4().optional(),
    to: z.iso.date().optional(),
  }),
};
