import type { Size } from "./catalog";

type Range = readonly [number, number];
export type Measurements = { waist: Range; length: number; hips: number; thigh: number; rise: number };

/** Garment size chart supplied by the store; centimeters, with 2–3 cm tolerance. */
export const pajamaMeasurements: Readonly<Record<Size, Measurements | null>> = {
  XL: { waist: [70, 95], length: 96, hips: 122, thigh: 68, rise: 34 },
  XXL: { waist: [75, 105], length: 103, hips: 126, thigh: 70, rise: 35 },
  XXXL: { waist: [80, 110], length: 106, hips: 128, thigh: 72, rise: 36 },
  XXXXL: { waist: [88, 120], length: 107, hips: 130, thigh: 76, rise: 40 },
  "5XL": null,
};

const persianNumber = new Intl.NumberFormat("fa-IR");
export const formatMeasurement = (value: number) => persianNumber.format(value);
export function formatRange(range: Range) {
  return `${formatMeasurement(range[0])} تا ${formatMeasurement(range[1])}`;
}
