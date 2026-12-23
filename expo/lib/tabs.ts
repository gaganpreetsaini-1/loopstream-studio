import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export interface AppTab {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: AndroidSymbol;
}

// The one list both tab layouts map over, so Quick view and the phones cannot drift apart.
export const tabs: AppTab[] = [
  { name: "index", title: "Studio", sf: { default: "play.tv", selected: "play.tv.fill" }, md: "live_tv", web: "live_tv" },
  { name: "library", title: "Library", sf: { default: "film", selected: "film.fill" }, md: "movie", web: "movie" },
  {
    name: "destinations",
    title: "Destinations",
    sf: { default: "paperplane", selected: "paperplane.fill" },
    md: "send",
    web: "send",
  },
  {
    name: "account",
    title: "Account",
    sf: { default: "person.circle", selected: "person.circle.fill" },
    md: "account_circle",
    web: "account_circle",
  },
];
