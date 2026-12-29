import { useEffect, useState } from "react";
import { API } from "../components/adminComponents/apiHelper";

export function useDayOutings(slug) {
  const [state, setState] = useState({ outings: [], loading: true, error: "" });
  useEffect(() => {
    const controller = new AbortController();
    setState({ outings: [], loading: true, error: "" });
    const url = slug ? `${API}/api/customized-holidays/slug/${encodeURIComponent(slug)}` : `${API}/api/customized-holidays?type=day-outing`;
    fetch(url, { signal: controller.signal }).then(async (response) => {
      const result = await response.json();
      if (slug && response.status === 404) {
        setState({ outings: [], loading: false, error: "" });
        return;
      }
      if (!response.ok || !result.success) throw new Error("Unable to load day outings");
      const outings = slug ? [result.data].filter((item) => item?.packageType === "day-outing") : result.data;
      setState({ outings, loading: false, error: "" });
    }).catch((error) => {
      if (error.name === "AbortError") return;
      setState({ outings: [], loading: false, error: "Day outings could not be loaded. Please try again later." });
    });
    return () => controller.abort();
  }, [slug]);
  return state;
}
