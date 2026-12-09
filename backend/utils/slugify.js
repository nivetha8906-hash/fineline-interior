/** Turn a title into a URL-safe slug: "Modern 3BHK @ Pune" -> "modern-3bhk-pune" */
const slugify = (value = '') =>
  value
    .toString()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/**
 * Ensure the slug is unique for a model, appending -2, -3 ... when needed.
 * `excludeId` lets an update keep its own slug.
 */
const uniqueSlug = async (Model, value, excludeId = null) => {
  const base = slugify(value) || 'item';
  let candidate = base;
  let counter = 2;

  // eslint-disable-next-line no-await-in-loop
  while (await Model.exists({ slug: candidate, _id: { $ne: excludeId } })) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
};

module.exports = { slugify, uniqueSlug };
