export type ListRecordingsWidgetQuery = {
  from?: string;
  page?: number;
  show?: string;
  to?: string;
};

export type ListRecordingsWidgetInput = {
  from?: string;
  page: number;
  show?: null | string;
  to?: string;
};
