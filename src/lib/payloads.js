/*
 * Content types and how each one is turned into the text stored in the QR code.
 * Every format here is a public convention understood by phone camera apps
 * (URI schemes, vCard, MeCard, WIFI:, iCalendar, BIP21).
 *
 * Field definition: { key, label, type, placeholder?, options?, showIf?, half? }
 * type: text | textarea | email | tel | url | number | select | checkbox | datetime-local
 */

// vCard 3.0 / iCalendar text escaping.
const vEsc = (s = "") =>
  String(s)
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/([,;])/g, "\\$1");
// MeCard and WIFI: escaping.
const mEsc = (s = "") => String(s).replace(/([\\;,:"])/g, "\\$1");
const clean = (s = "") => String(s).trim();
const phone = (s = "") => clean(s).replace(/[\s()-]/g, "");

function query(params) {
  const parts = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && clean(v) !== "")
    .map(([k, v]) => `${k}=${encodeURIComponent(clean(v))}`);
  return parts.length ? `?${parts.join("&")}` : "";
}

// "2026-12-06T10:30" -> "20261206T103000"
function icsDate(v) {
  if (!v) return "";
  let s = v.replace(/[-:]/g, "");
  if (s.length === 13) s += "00";
  return s;
}

const lines = (arr) => arr.filter(Boolean).join("\n");

export const CONTENT_TYPES = [
  {
    id: "url",
    label: "URL",
    fields: [{ key: "url", label: "Website URL", type: "url", placeholder: "https://example.com" }],
    defaults: { url: "https://example.com" },
    build: (v) => clean(v.url),
  },
  {
    id: "text",
    label: "Text",
    fields: [{ key: "text", label: "Your text", type: "textarea", placeholder: "Any text…" }],
    defaults: { text: "" },
    build: (v) => v.text || "",
  },
  {
    id: "email",
    label: "Email",
    fields: [
      { key: "to", label: "Email address", type: "email", placeholder: "name@example.com" },
      { key: "subject", label: "Subject", type: "text" },
      { key: "body", label: "Message", type: "textarea" },
    ],
    defaults: { to: "", subject: "", body: "" },
    build: (v) => (clean(v.to) ? `mailto:${clean(v.to)}${query({ subject: v.subject, body: v.body })}` : ""),
  },
  {
    id: "phone",
    label: "Phone",
    fields: [{ key: "number", label: "Phone number", type: "tel", placeholder: "+1 555 123 4567" }],
    defaults: { number: "" },
    build: (v) => (phone(v.number) ? `tel:${phone(v.number)}` : ""),
  },
  {
    id: "sms",
    label: "SMS",
    fields: [
      { key: "number", label: "Phone number", type: "tel", placeholder: "+1 555 123 4567" },
      { key: "message", label: "Message", type: "textarea" },
    ],
    defaults: { number: "", message: "" },
    build: (v) => (phone(v.number) ? `SMSTO:${phone(v.number)}:${v.message || ""}` : ""),
  },
  {
    id: "vcard",
    label: "vCard",
    fields: [
      { key: "firstName", label: "First name", type: "text", half: true },
      { key: "lastName", label: "Last name", type: "text", half: true },
      { key: "mobile", label: "Mobile", type: "tel", half: true },
      { key: "phone", label: "Phone", type: "tel", half: true },
      { key: "fax", label: "Fax", type: "tel", half: true },
      { key: "email", label: "Email", type: "email", half: true },
      { key: "company", label: "Company", type: "text", half: true },
      { key: "job", label: "Job title", type: "text", half: true },
      { key: "street", label: "Street", type: "text" },
      { key: "city", label: "City", type: "text", half: true },
      { key: "zip", label: "ZIP / Postal code", type: "text", half: true },
      { key: "state", label: "State / Region", type: "text", half: true },
      { key: "country", label: "Country", type: "text", half: true },
      { key: "website", label: "Website", type: "url" },
    ],
    defaults: {
      firstName: "",
      lastName: "",
      mobile: "",
      phone: "",
      fax: "",
      email: "",
      company: "",
      job: "",
      street: "",
      city: "",
      zip: "",
      state: "",
      country: "",
      website: "",
    },
    build: (v) => {
      const name = [v.firstName, v.lastName].map(clean).filter(Boolean).join(" ");
      if (!name && !clean(v.company)) return "";
      const hasAddr = [v.street, v.city, v.state, v.zip, v.country].some((x) => clean(x));
      return lines([
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${vEsc(clean(v.lastName))};${vEsc(clean(v.firstName))};;;`,
        `FN:${vEsc(name || clean(v.company))}`,
        clean(v.company) && `ORG:${vEsc(clean(v.company))}`,
        clean(v.job) && `TITLE:${vEsc(clean(v.job))}`,
        phone(v.mobile) && `TEL;TYPE=CELL:${phone(v.mobile)}`,
        phone(v.phone) && `TEL;TYPE=WORK,VOICE:${phone(v.phone)}`,
        phone(v.fax) && `TEL;TYPE=WORK,FAX:${phone(v.fax)}`,
        clean(v.email) && `EMAIL:${clean(v.email)}`,
        clean(v.website) && `URL:${clean(v.website)}`,
        hasAddr &&
          `ADR;TYPE=WORK:;;${[v.street, v.city, v.state, v.zip, v.country].map((x) => vEsc(clean(x))).join(";")}`,
        "END:VCARD",
      ]);
    },
  },
  {
    id: "mecard",
    label: "MeCard",
    fields: [
      { key: "firstName", label: "First name", type: "text", half: true },
      { key: "lastName", label: "Last name", type: "text", half: true },
      { key: "nickname", label: "Nickname", type: "text", half: true },
      { key: "phone", label: "Phone", type: "tel", half: true },
      { key: "email", label: "Email", type: "email", half: true },
      { key: "birthday", label: "Birthday", type: "date", half: true },
      { key: "address", label: "Address", type: "text" },
      { key: "website", label: "Website", type: "url" },
      { key: "note", label: "Note", type: "textarea" },
    ],
    defaults: {
      firstName: "",
      lastName: "",
      nickname: "",
      phone: "",
      email: "",
      birthday: "",
      address: "",
      website: "",
      note: "",
    },
    build: (v) => {
      const first = clean(v.firstName);
      const last = clean(v.lastName);
      if (!first && !last) return "";
      const parts = [
        `N:${mEsc(last)}${first ? "," + mEsc(first) : ""}`,
        clean(v.nickname) && `NICKNAME:${mEsc(clean(v.nickname))}`,
        phone(v.phone) && `TEL:${phone(v.phone)}`,
        clean(v.email) && `EMAIL:${mEsc(clean(v.email))}`,
        v.birthday && `BDAY:${v.birthday.replace(/-/g, "")}`,
        clean(v.address) && `ADR:${mEsc(clean(v.address))}`,
        clean(v.website) && `URL:${mEsc(clean(v.website))}`,
        clean(v.note) && `NOTE:${mEsc(clean(v.note))}`,
      ].filter(Boolean);
      return `MECARD:${parts.join(";")};;`;
    },
  },
  {
    id: "location",
    label: "Location",
    fields: [
      { key: "lat", label: "Latitude", type: "number", placeholder: "45.8150", half: true },
      { key: "lng", label: "Longitude", type: "number", placeholder: "15.9819", half: true },
      {
        key: "format",
        label: "Format",
        type: "select",
        options: [
          { value: "maps", label: "Map link (opens on any phone)" },
          { value: "geo", label: "geo: URI (opens the default map app on Android)" },
        ],
      },
    ],
    defaults: { lat: "", lng: "", format: "maps" },
    build: (v) => {
      const lat = parseFloat(v.lat);
      const lng = parseFloat(v.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return "";
      return v.format === "geo" ? `geo:${lat},${lng}` : `https://maps.google.com/?q=${lat},${lng}`;
    },
  },
  {
    id: "facebook",
    label: "Facebook",
    fields: [
      {
        key: "url",
        label: "Facebook page or profile URL",
        type: "url",
        placeholder: "https://www.facebook.com/yourpage",
      },
    ],
    defaults: { url: "" },
    build: (v) => clean(v.url),
  },
  {
    id: "x",
    label: "X / Twitter",
    fields: [
      {
        key: "mode",
        label: "Link to",
        type: "select",
        options: [
          { value: "profile", label: "A profile" },
          { value: "post", label: "Write a post (pre-filled text)" },
        ],
      },
      {
        key: "username",
        label: "Username",
        type: "text",
        placeholder: "username",
        showIf: (v) => v.mode === "profile",
      },
      { key: "text", label: "Post text", type: "textarea", showIf: (v) => v.mode === "post" },
    ],
    defaults: { mode: "profile", username: "", text: "" },
    build: (v) => {
      if (v.mode === "post") return clean(v.text) ? `https://x.com/intent/tweet${query({ text: v.text })}` : "";
      const user = clean(v.username).replace(/^@/, "");
      return user ? `https://x.com/${encodeURIComponent(user)}` : "";
    },
  },
  {
    id: "youtube",
    label: "YouTube",
    fields: [
      { key: "url", label: "Video or channel URL", type: "url", placeholder: "https://www.youtube.com/watch?v=…" },
    ],
    defaults: { url: "" },
    build: (v) => clean(v.url),
  },
  {
    id: "wifi",
    label: "Wi-Fi",
    fields: [
      { key: "ssid", label: "Network name (SSID)", type: "text" },
      { key: "password", label: "Password", type: "text", showIf: (v) => v.encryption !== "nopass" },
      {
        key: "encryption",
        label: "Encryption",
        type: "select",
        options: [
          { value: "WPA", label: "WPA / WPA2 / WPA3" },
          { value: "WEP", label: "WEP" },
          { value: "nopass", label: "None (open network)" },
        ],
      },
      { key: "hidden", label: "Hidden network", type: "checkbox" },
    ],
    defaults: { ssid: "", password: "", encryption: "WPA", hidden: false },
    build: (v) => {
      if (!v.ssid) return "";
      const pass = v.encryption !== "nopass" && v.password ? `P:${mEsc(v.password)};` : "";
      return `WIFI:T:${v.encryption};S:${mEsc(v.ssid)};${pass}${v.hidden ? "H:true;" : ""};`;
    },
  },
  {
    id: "event",
    label: "Event",
    fields: [
      { key: "title", label: "Event title", type: "text" },
      { key: "location", label: "Location", type: "text" },
      { key: "start", label: "Starts", type: "datetime-local", half: true },
      { key: "end", label: "Ends", type: "datetime-local", half: true },
      { key: "description", label: "Description", type: "textarea" },
    ],
    defaults: { title: "", location: "", start: "", end: "", description: "" },
    build: (v) => {
      if (!clean(v.title) || !v.start) return "";
      return lines([
        "BEGIN:VEVENT",
        `SUMMARY:${vEsc(clean(v.title))}`,
        clean(v.location) && `LOCATION:${vEsc(clean(v.location))}`,
        `DTSTART:${icsDate(v.start)}`,
        v.end && `DTEND:${icsDate(v.end)}`,
        clean(v.description) && `DESCRIPTION:${vEsc(clean(v.description))}`,
        "END:VEVENT",
      ]);
    },
  },
  {
    id: "crypto",
    label: "Crypto",
    fields: [
      {
        key: "currency",
        label: "Currency",
        type: "select",
        options: [
          { value: "bitcoin", label: "Bitcoin" },
          { value: "bitcoincash", label: "Bitcoin Cash" },
          { value: "litecoin", label: "Litecoin" },
          { value: "dash", label: "Dash" },
          { value: "ethereum", label: "Ethereum (address only)" },
        ],
      },
      { key: "address", label: "Receiver address", type: "text" },
      { key: "amount", label: "Amount", type: "number", half: true, showIf: (v) => v.currency !== "ethereum" },
      { key: "label", label: "Label", type: "text", half: true, showIf: (v) => v.currency !== "ethereum" },
      { key: "message", label: "Message", type: "text", showIf: (v) => v.currency !== "ethereum" },
    ],
    defaults: { currency: "bitcoin", address: "", amount: "", label: "", message: "" },
    build: (v) => {
      const addr = clean(v.address);
      if (!addr) return "";
      if (v.currency === "ethereum") return `ethereum:${addr}`;
      return `${v.currency}:${addr}${query({ amount: v.amount, label: v.label, message: v.message })}`;
    },
  },
];

export function defaultValues() {
  return Object.fromEntries(CONTENT_TYPES.map((t) => [t.id, { ...t.defaults }]));
}
