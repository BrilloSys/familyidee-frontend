import wretch from "wretch";

export default function useWretch(_target: "base" | "local" = "base") {
  return wretch()
    .content("application/json")
    .accept("application/json, text/plain, */*")
    .options({ credentials: "include" })
    .catcherFallback((error) => {
      throw error;
    });
}
