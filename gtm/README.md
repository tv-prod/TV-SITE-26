# Google Tag Manager import — GTM-M4C6HVKZ

The site (`index.html` and `packages.html`) loads container **GTM-M4C6HVKZ** and pushes behavior events to `dataLayer`. It no longer loads `gtag.js` for GA4 `G-1PGYDWZM7C` or Google Ads `AW-18159733489`. Those tags live in this container so hits are not counted twice.

Meta Pixel and Vercel Analytics stay on the pages and are not part of this container.

`accountId` and `containerId` in the JSON are `0`. That is the placeholder an export uses; Import Container remaps them onto GTM-M4C6HVKZ.

## Import

1. Open [tagmanager.google.com](https://tagmanager.google.com/) → container **GTM-M4C6HVKZ**.
2. **Admin → Import Container**.
3. Choose `gtm/GTM-M4C6HVKZ-import.json`.
4. Choose the existing workspace.
5. **Merge**. The container is empty today, so either conflict option is safe. On a later re-import, choose **Overwrite** for conflicts with this file’s tags, triggers, and variables.
6. Confirm after import:
   - **Google Tag - GA4 G-1PGYDWZM7C** and **Google Tag - Google Ads AW-18159733489** fire on **Initialization - All Pages**.
   - **Conversion Linker** fires on **All Pages**.
   - If a tag comes in with no trigger, re-select those built-in triggers (ids `2147479573` and `2147479553`). Import sometimes drops built-in trigger links.
7. Use GTM Preview against the site, then **Publish**. Publishing the container is separate from deploying the site.

The Ads Google tag (`AW-18159733489`) is the remarketing / Google tag for that Ads account. The Conversion Linker stores the click id (`gclid`) used by the conversion tags.

## Tags

| Tag | Type | Fires on |
|---|---|---|
| Google Tag - GA4 G-1PGYDWZM7C | Google tag `googtag` | Initialization - All Pages. Sends the GA4 page view. |
| Google Tag - Google Ads AW-18159733489 | Google tag `googtag` | Initialization - All Pages. Ads remarketing. |
| Conversion Linker | `gclidw` | All Pages |
| Google Ads Conversion - generate_lead | `awct` label `W70MCOXgp-gcEPGVntND` | `generate_lead`. Enhanced Conversions from `{{DLV - user_data}}` when the event includes it. |
| Google Ads Conversion - whatsapp_click | `awct` label `V-LeCK7CyskdEPGVntND` | `whatsapp_click` |
| Google Ads Conversion - header_contact_click | `awct` label `fjCVCLHCyskdEPGVntND` | `header_contact_click` |
| GA4 Event - * | `gaawe` measurement ID `G-1PGYDWZM7C` | One tag per custom event below, with that event’s parameters. |

`user_data` is only for the Ads Enhanced Conversions tag. It is not a GA4 event parameter (it is an email and a phone number).

## Events and parameters

Pushed by `/assets/js/tracking.js`. Names are snake_case.

| Event | Parameters | When |
|---|---|---|
| `generate_lead` | `form_location`: `home` \| `packages`. `user_data.email`, `user_data.phone_number` when the form has them (plain text; GTM / Ads hashes them). | Contact form reached the Apps Script `.then` path, once per email+phone on that page. Not fired from `.catch` or a missing endpoint. |
| `form_start` | `form_location` | First focus, input, or change on a field in `#cfForm` or `#pkgCfForm`. |
| `form_abandon` | `form_location`, `last_field`, `fields_filled` | The visitor started the form and did not successfully submit. Once, on `visibilitychange` → `hidden` or `pagehide`. |
| `nav_click` | `nav_item`, `link_url` | Top menu: עלינו, המלצות, עבודות, חבילות, תהליך, צור קשר, מוצרים (the toggle), and each product in the dropdown (product name + destination). |
| `header_contact_click` | `link_url` | `a.nav-cta` whose label is צרו קשר (home header). Not the menu item צור קשר, and not the packages “חזרה לאתר” button. |
| `testimonial_nav` | `direction`: `next` \| `prev` | Testimonial carousel arrows and side cards, home and packages. |
| `testimonial_play` | `testimonial_name` | Vimeo `play` inside the testimonial frame (player API). Once per iframe. |
| `portfolio_video_open` | `video_title` | Click on `.fw-card[data-title]` (opens `#work-modal`). |
| `category_open` | `category` | `button.work-cat-card[data-cat]` (Hebrew name). Mobile `.mob-cat-btn` uses the same event. |
| `packages_click` | `source`: `discount_popup` \| `cta_band` \| `nav` \| `other`, `link_url` | Any home-page link to `packages.html` (`a.dp-cta`, `a.cta-box`, `a.cta-big-btn`, nav, anything else). |
| `discount_popup_view` | — | Home `#disc-overlay` or packages `#pkg-disc-overlay` gains `.open`. |
| `discount_popup_close` | `method` | `close` (X), `dismiss` (continue without the offer / בלי הקוד), `overlay` (backdrop), `cta` (`#pkdCta`), `copy` (`#pkdCopy`, popup stays open). |
| `package_contact_click` | `package_name` | Each `a.btn-pkg.pkg-disc-trigger` on packages.html. |
| `whatsapp_click` | `click_location` | Every WhatsApp link. A WhatsApp icon in the social row also pushes `social_click`. |
| `phone_click` | `click_location` | Every `tel:` link. |
| `email_click` | `click_location` | Every `mailto:` link. |
| `social_click` | `platform`: `linkedin` \| `facebook` \| `instagram` \| `whatsapp`, `click_location` | Icon row `.cf-socials`. |
| `about_video_play` | — | Click on `#about-video-overlay` (unmute / replay the about film). |

`click_location` values: `contact_form` (the WhatsApp button under the form), `social_row` (the icon row), `footer`, `header`, `other`.

`form_location` is `home` for `#cfForm` and `packages` for `#pkgCfForm`.

Phone numbers are trimmed to E.164 when they are clearly international or Israeli (`05…` → `+972…`). Emails are trimmed and lowercased. Values are not hashed in the browser.

## GA4 custom dimensions to register

In GA4 Admin → **Custom definitions** → **Custom dimensions**, create **Event**-scoped dimensions so these parameters are available in reports. The event parameter name and the dimension name can match.

| Dimension / event parameter | Events that send it |
|---|---|
| `form_location` | `generate_lead`, `form_start`, `form_abandon` |
| `click_location` | `whatsapp_click`, `phone_click`, `email_click`, `social_click` |
| `nav_item` | `nav_click` |
| `video_title` | `portfolio_video_open` |
| `category` | `category_open` |
| `package_name` | `package_contact_click` |
| `source` | `packages_click` |
| `direction` | `testimonial_nav` |
| `platform` | `social_click` |
| `testimonial_name` | `testimonial_play` |

Also sent, and worth registering if you want them in explorations: `link_url`, `last_field`, `fields_filled`, `method`.

Do not register `email` or `phone_number` as GA4 dimensions.
