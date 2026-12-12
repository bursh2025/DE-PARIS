const paths = {
  calendar: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18m-14 4h2m2 0h2m2 0h2M7 17h2m2 0h2",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2",
  menu: "M12 6C8 3 5 4 2 4v15c4-.7 7-.5 10 1 3-1.5 6-1.7 10-1V4c-3 0-6-1-10 2Zm0 0v14",
  arrow: "M5 19 19 5M6 5h13v13",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6",
  chevron: "m6 9 6 6 6-6",
  instagram: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm9 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm1-5h.01",
  telegram: "m22 3-4 18-6-5-3 3v-5l9-8-12 6-4-2 20-7ZM9 14l3 2",
  whatsapp: "M21 12a9 9 0 0 1-13.4 7.9L3 21l1.2-4.5A9 9 0 1 1 21 12ZM9 8l1 2-1 1a7 7 0 0 0 4 4l1-1 2 1c-.2 1.2-1 2-2 2-3 0-7-4-7-7 0-1 .8-1.8 2-2Z",
};

export default function Icon({ name, size }) {
  return (
    <svg className="line-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
