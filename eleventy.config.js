// Eleventy configuration for meconsulting.com
// Content lives in src/projects, src/team and src/jobs (one Markdown file each),
// edited by staff through the admin page at /admin.

import { eleventyImageTransformPlugin } from '@11ty/eleventy-img';

export default function (eleventyConfig) {
  // Resize photos at build time: each <img> pointing at a JPG/PNG/WebP becomes a <picture>
  // with WebP + JPEG at a few widths, so phones and small cards don't download full-size files.
  // Add the attribute eleventy:ignore to an <img> to leave it untouched.
  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
    extensions: 'html',
    formats: ['svg', 'webp', 'jpeg'],   // 'svg' + svgShortCircuit keeps SVG icons as SVG
    widths: [480, 960, 1600],
    svgShortCircuit: true,
    htmlOptions: { imgAttributes: { loading: 'lazy', decoding: 'async' } }
  });

  // Copy static files straight through to the built site
  eleventyConfig.addPassthroughCopy({ 'src/images': 'images' });
  eleventyConfig.addPassthroughCopy({ 'src/css': 'css' });
  eleventyConfig.addPassthroughCopy({ 'src/js': 'js' });
  eleventyConfig.addPassthroughCopy({ 'src/admin': 'admin' });
  eleventyConfig.addPassthroughCopy({ 'src/downloads': 'downloads' });
  eleventyConfig.addPassthroughCopy({ 'src/fonts': 'fonts' });
  eleventyConfig.addPassthroughCopy({ 'src/favicon.png': 'favicon.png' });

  const byOrder = (a, b) => (a.data.order ?? 999) - (b.data.order ?? 999) || String(a.data.title || a.data.name).localeCompare(String(b.data.title || b.data.name));

  eleventyConfig.addCollection('projects', api => api.getFilteredByGlob('src/projects/*.md').sort(byOrder));
  eleventyConfig.addCollection('team', api => api.getFilteredByGlob('src/team/*.md').sort(byOrder));
  eleventyConfig.addCollection('jobs', api => api.getFilteredByGlob('src/jobs/*.md').filter(j => j.data.open !== false).sort(byOrder));

  // Look up a project by its file slug (used by homepage settings)
  eleventyConfig.addFilter('projectBySlug', (projects, slug) => projects.find(p => p.fileSlug === slug));
  eleventyConfig.addFilter('inMarket', (projects, market) => projects.filter(p => p.data.market === market));
  eleventyConfig.addFilter('byDept', (people, dept) => people.filter(p => p.data.department === dept));
  eleventyConfig.addFilter('initials', name => String(name).split(/\s+/).filter(Boolean).map(w => w[0]).filter((c, i, a) => i === 0 || i === a.length - 1).join('').toUpperCase());
  eleventyConfig.addFilter('firstName', name => String(name).split(/\s+/)[0]);
  eleventyConfig.addFilter('json', v => JSON.stringify(v));
  eleventyConfig.addFilter('mailtoSubject', (to, subject) => 'mailto:' + String(to).replace(/\s+/g, '') + '?subject=' + encodeURIComponent(subject || ''));
  // "HVAC, plumbing, electrical and fire alarm" from a project's systems list
  eleventyConfig.addFilter('systemsSentence', (systems, disciplines) => {
    const names = (systems || []).map(s => disciplines[s] && disciplines[s].label).filter(Boolean)
      .map(n => (n === 'HVAC' ? n : n.toLowerCase()));
    const list = names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
    return /systems$/.test(list) ? list : list + ' systems';
  });
  eleventyConfig.addFilter('exceptSlug', (items, slug) => items.filter(i => i.fileSlug !== slug));
  eleventyConfig.addFilter('newsDate', d => new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }));
  eleventyConfig.addFilter('year', () => new Date().getFullYear());

  return {
    dir: { input: 'src', includes: '_includes', data: '_data', output: '_site' },
    templateFormats: ['njk', 'md'],
    htmlTemplateEngine: 'njk',
    markdownTemplateEngine: 'njk'
  };
}
