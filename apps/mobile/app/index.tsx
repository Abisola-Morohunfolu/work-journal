import { Redirect } from "expo-router";

import {
  resolveInitialHref,
  usePlaceholderSession
} from "../src/session/placeholder-session";

export default function IndexRoute() {
  const session = usePlaceholderSession();

  return <Redirect href={resolveInitialHref(session.status)} />;
}

