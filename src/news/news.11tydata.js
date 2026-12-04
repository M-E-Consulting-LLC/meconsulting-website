export default {
  layout: 'news-post.njk',
  tags: ['news'],
  nav: 'news',
  permalink: '/news/{{ page.fileSlug }}/',
  eleventyComputed: {
    og_image: (d) => d.image,
    description: (d) => d.summary,
    seo_title: (d) => `${d.title} | M&E Consulting News`
  }
};
