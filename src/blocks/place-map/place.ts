import type { Tone } from "@/ui/tone";

/** Something with a position: a stop, a site, a vehicle, a customer. */
export interface Place {
  id: string;
  lat: number;
  lng: number;
  /** Its name, on the marker's label and in the list. */
  label: string;
  /** One quiet line: an address, a time window. */
  detail?: string;
  /** Its state, as the colour of its marker and its dot in the list. */
  tone?: Tone;
}
