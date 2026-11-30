// Page numbers to show: always the first and last, a few around the current page,
// and "gap" where pages are skipped. Example: 1 gap 4 5 6 gap 20
export const pageWindow = (page, total, span = 1) => {
  const wanted = new Set([1, total, page]);
  for (let i = 1; i <= span; i += 1) {
    wanted.add(page - i);
    wanted.add(page + i);
  }
  const pages = [...wanted]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);

  const result = [];

  pages.forEach((p, index) => {
    const previous = pages[index - 1];
    if (previous !== undefined) {
      if (p - previous === 2)
        result.push(previous + 1); // one missing page: show it
      else if (p - previous > 2) result.push("gap");
    }
    result.push(p);
  });

  return result;
};
