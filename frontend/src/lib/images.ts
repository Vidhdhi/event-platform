import type { StaticImageData } from "next/image";
import balloons from "@/assets/events/balloons.jpg";
import catering from "@/assets/events/catering.jpg";
import concertLights from "@/assets/events/concert-lights.jpg";
import conference from "@/assets/events/conference.jpg";
import confetti from "@/assets/events/confetti.jpg";
import dinner from "@/assets/events/dinner.jpg";
import longTable from "@/assets/events/long-table.jpg";
import photographer from "@/assets/events/photographer.jpg";
import rings from "@/assets/events/rings.jpg";
import tableDecor from "@/assets/events/table-decor.jpg";
import weddingChairs from "@/assets/events/wedding-chairs.jpg";
import weddingCouple from "@/assets/events/wedding-couple.jpg";
import weddingHands from "@/assets/events/wedding-hands.jpg";

// Photos by Unsplash contributors (unsplash.com/license), stored locally
export const IMAGES = {
  balloons,
  catering,
  concertLights,
  conference,
  confetti,
  dinner,
  longTable,
  photographer,
  rings,
  tableDecor,
  weddingChairs,
  weddingCouple,
  weddingHands,
};

const EVENT_TYPE_IMAGES: Record<string, StaticImageData> = {
  wedding: weddingChairs,
  birthday: balloons,
  corporate: conference,
};

const CATEGORY_IMAGES: Record<string, StaticImageData> = {
  Photography: photographer,
  Catering: catering,
  Venue: longTable,
  Decoration: tableDecor,
  "Music & DJ": concertLights,
  Makeup: weddingHands,
  Other: confetti,
};

// Cover photo for an event card, chosen by its type
export function eventImage(type: string): StaticImageData {
  return EVENT_TYPE_IMAGES[type] ?? confetti;
}

// Fallback cover for a vendor service with no photos of its own
export function categoryImage(category: string): StaticImageData {
  return CATEGORY_IMAGES[category] ?? confetti;
}
