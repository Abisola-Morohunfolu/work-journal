import { Redirect } from "expo-router";

import {
  resolveInitialHref,
  usePlaceholderSession
} from "../src/session/placeholder-session";

export default function IndexRoute() {
  const session = usePlaceholderSession();

  if (session.status === "loading") {
    return null;
  }

  return <Redirect href={resolveInitialHref(session.status)} />;
}
