export default {
  eleventyComputed: {
    permalink(data) {
      if (data.permalink) return data.permalink;
      const stem = (data.page?.filePathStem || "").replace(/^\/+/, "");
      if (!stem) return false;
      return `${stem}.html`;
    },
  },
};
