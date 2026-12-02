import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";

export const SORTS = {
  newest: "Newest",
  price_asc: "Price: low to high",
  price_desc: "Price: high to low",
  name_asc: "Name: A to Z",
};

// Only plain whole numbers are accepted for prices
const digits = (value) => (/^\d{1,9}$/.test(value ?? "") ? value : "");

export const useListingParams = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Everything in the URL is untrusted: clean it before use
  const values = useMemo(() => {
    let min = digits(searchParams.get("min"));
    let max = digits(searchParams.get("max"));
    if (min && max && Number(min) > Number(max)) [min, max] = [max, min];

    const sort = searchParams.get("sort");
    return {
      page: Math.max(1, (Number.parseInt(searchParams.get("page"), 10)) || 1),
      q: (searchParams.get("q") ?? "").trim().slice(0, 100),
      sort: Object.hasOwn(SORTS, sort) ? sort : "newest",
      min,
      max,
      inStock: searchParams.get("inStock") === "true",
      sale: searchParams.get("sale") === "true",
    };
  }, [searchParams]);

  // update({ min: "5000" }) sets it; an empty value, false or null removes it
  const update = useCallback(
    (changes, { resetPage = true, replace = false } = {}) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          Object.entries(changes).forEach(([key, value]) => {
            if (value === "" || value === false || value == null)
              next.delete(key);
            else next.set(key, String(value));
          });
          if (resetPage) next.delete("page");
          return next;
        },
        { replace },
      );
    },
    [setSearchParams],
  );

  // Clears the filters but keeps the search words and the sort order
  const clearFilters = useCallback(() => {
    setSearchParams((previous) => {
      const next = new URLSearchParams();
      ["q", "sort"].forEach((key) => {
        if (previous.get(key)) next.set(key, previous.get(key));
      });
      return next;
    });
  }, [setSearchParams]);

  const activeCount =
    (values.min || values.max ? 1 : 0) +
    (values.inStock ? 1 : 0) +
    (values.sale ? 1 : 0);

  return {  searchParams, values, update, clearFilters, activeCount };
};
