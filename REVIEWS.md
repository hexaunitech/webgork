# Add client reviews

The public review page is `/reviews`; published reviews open at `/reviews/<slug>`. Review data lives in `reviews.json`. It currently has ten draft slots so real client feedback can be entered without publishing invented testimonials.

To publish an entry, replace its values with a real review and set:

- `status` to `published`
- `name`, `service`, and the client's exact `content`
- `stars` to the real integer rating from 1 to 5
- `consent` to `true` only after the client has approved republication
- `datePublished` to the original review date in `YYYY-MM-DD` format
- `image` and `imageAlt` only when you have permission to use the client's photo
- `source` and `sourceUrl` when it came from a public review source

`role`, `company`, `description`, `metaTitle`, and `keywords` are optional. Do not make up a person's name, rating, quote, image, or source. Restart the server after editing the JSON. Only valid, approved entries appear on the page, get an individual SEO URL, and enter the sitemap.

The pages use normal title, description, canonical, and social metadata. They intentionally do not output `Review` or `AggregateRating` markup for WebGork's own reviews: Google says self-serving reviews about an organization are ineligible for review stars in search results. See [Google's review snippet guidance](https://developers.google.com/search/docs/appearance/structured-data/review-snippet).
