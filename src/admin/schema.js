const f = (name, label, type = 'text', extra) => ({ name, label, type, ...extra })
const STATUS = f('status', 'Status', 'select', { options: [['draft', 'Draft (hidden)'], ['published', 'Published / active'], ['archived', 'Archived']] })
const PUB_STATUS = f('status', 'Status', 'select', {
  options: [['draft', 'Draft (hidden)'], ['announcement', 'Announcement (not yet confirmed)'], ['published', 'Confirmed / officially scheduled'], ['archived', 'Archived']],
  hint: 'Only choose "Confirmed" when the event is officially scheduled.',
})
const BRANCH = f('branch_id', 'Branch', 'ref')
const SOCIAL = [f('instagram', 'Instagram URL', 'url'), f('facebook', 'Facebook URL', 'url')]
const person = [
  f('name', 'Full name', 'text', { required: true }), f('role', 'Job title / position', 'i18n'), f('bio', 'Biography', 'i18ntext'),
  f('photo_url', 'Photograph', 'image'), ...SOCIAL, f('linkedin', 'LinkedIn URL', 'url'),
]
const program = [
  f('title', 'Title', 'i18n'), f('description', 'Short description', 'i18ntext'), f('details', 'Details page text', 'i18ntext'),
  f('cover_url', 'Cover photograph / poster', 'image'), f('gallery', 'Extra photos', 'gallery'),
  f('planned_date', 'Planned date', 'date'), f('location', 'Location', 'i18n'), BRANCH,
  f('registration_status', 'Registration status', 'select', { options: [['not_open', 'Not open yet'], ['open', 'Open'], ['closed', 'Closed'], ['full', 'Full']] }),
  f('registration_url', 'Registration link', 'url'), PUB_STATUS,
]

export const COLLECTIONS = {
  branches: { label: 'Branches', one: 'branch', fields: [
    f('name', 'Branch name', 'i18n'), f('city', 'City', 'i18n'), f('tagline', 'Tagline', 'i18n'), f('description', 'Description', 'i18ntext'),
    f('cover_url', 'Cover photo', 'image'), f('gallery', 'Photo gallery', 'gallery'),
    f('facilities', 'Facilities', 'i18ntext'), f('services', 'Services', 'i18ntext'), f('table_count', 'Number of billiard tables', 'number'),
    f('address', 'Address', 'i18n'), f('map_query', 'Google Maps search', 'text', { hint: 'Exact address, place name, or "latitude,longitude".' }),
    f('phone', 'Phone', 'tel'), f('whatsapp', 'WhatsApp number', 'tel', { hint: 'With country code, e.g. +212…' }), f('email', 'Email', 'email'),
    f('hours', 'Opening hours', 'i18ntext'), ...SOCIAL, f('tiktok', 'TikTok URL', 'url'), f('youtube', 'YouTube URL', 'url'), STATUS,
  ] },
  founders: { label: 'Founders', one: 'founder', fields: [...person, STATUS] },
  team_members: { label: 'Team', one: 'team member', fields: [...person, BRANCH, STATUS] },
  partners: { label: 'Partners & Sponsors', one: 'partner', fields: [
    f('name', 'Name', 'text', { required: true }), f('description', 'Description', 'i18ntext'), f('logo_url', 'Logo', 'image', { hint: 'Shown in the sliding sponsors banner once Status is Published.' }),
    f('photo_url', 'Photograph', 'image'), f('website', 'Website', 'url'), ...SOCIAL, STATUS,
  ] },
  tournaments: { label: 'Tournaments', one: 'tournament', fields: [
    f('title', 'Tournament name', 'i18n'),
    f('phase', 'Category tab', 'select', { options: [['past', 'Past'], ['current', 'Current'], ['upcoming', 'Upcoming']] }),
    f('category', 'Tournament category (8-Ball, Snooker…)', 'i18n'), BRANCH, f('location', 'Location', 'i18n'),
    f('start_date', 'Start date', 'date'), f('end_date', 'End date', 'date'), f('participants', 'Number of participants', 'number'),
    f('poster_url', 'Poster', 'image'), f('gallery', 'Photographs', 'gallery'), f('description', 'Short description', 'i18ntext'),
    f('winners', 'Winners', 'i18ntext'), f('results', 'Final results', 'i18ntext'), f('source_url', 'Official results link', 'url'),
    f('bracket', 'Bracket matches', 'bracket', { hint: 'One match per line: round size; race to; match no; player A; score A; score B; player B; table; time. Use FF for a forfeit.' }), STATUS,
  ] },
  events: { label: 'Upcoming Events', one: 'event', fields: program },
  programs: { label: 'Circuits & Programs', one: 'program', fields: program },
  facilities: { label: 'Facilities', one: 'facility', fields: [f('title', 'Title', 'i18n'), f('description', 'Description', 'i18ntext'), f('image_url', 'Photograph', 'image'), STATUS] },
  gallery_items: { label: 'Gallery photos', one: 'photo', fields: [f('image_url', 'Photograph', 'image'), f('caption', 'Caption', 'i18n'), BRANCH, STATUS] },
  social_links: { label: 'Social Media Links', one: 'link', fields: [
    f('platform', 'Platform', 'select', { options: [['instagram', 'Instagram'], ['facebook', 'Facebook'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['linkedin', 'LinkedIn'], ['website', 'Other website']] }),
    f('url', 'URL', 'url', { required: true }), STATUS,
  ] },
}

const head = [f('eyebrow', 'Small heading', 'i18n'), f('title', 'Title', 'i18n')]
const body = f('body', 'Paragraph', 'i18ntext')
const limit = f('limit', 'Number of items shown', 'number')
const list = (label) => ({ label, fields: [...head, body, limit] })
export const SECTION_TYPES = {
  hero: { label: 'Hero', fields: [...head, body, f('image', 'Background photo / banner', 'image'), f('buttons', 'Buttons', 'buttons')] },
  text: { label: 'Text + image', fields: [...head, body, f('image', 'Photo', 'image'), f('buttons', 'Buttons', 'buttons')] },
  banner: { label: 'Promotional banner', fields: [...head, body, f('image', 'Banner image', 'image'), f('buttons', 'Buttons', 'buttons')] },
  branches: list('Branches'), founders: list('Founders'), team: list('Team'), partners: list('Partners'),
  tournaments: list('Tournaments'), programs: list('Circuits & programs'), events: list('Upcoming events'), facilities: list('Facilities'),
  gallery: { label: 'Photo gallery', fields: [...head, limit] },
  contact: { label: 'Contact block', fields: [...head, body, f('map', 'Google Maps search (optional)'), f('buttons', 'Buttons', 'buttons')] },
  company: { label: 'Company information', fields: head },
}
