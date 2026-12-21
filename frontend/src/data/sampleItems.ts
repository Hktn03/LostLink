export type Item = {
  id: number;
  title: string;
  category: string;
  location: string;
  date: string;
  status: "Lost" | "Found";
  image: string;
};

// Temporary fictional listings for the home and browse pages.
export const sampleItems: Item[] = [
  {
    id: 1,
    title: "Black Wireless Earbuds",
    category: "Electronics",
    location: "IUS Library",
    date: "2026-12-18",
    status: "Lost",
    image: "/items/earbuds.svg",
  },
  {
    id: 2,
    title: "Blue Water Bottle",
    category: "Drinkware",
    location: "Cafeteria",
    date: "2026-12-18",
    status: "Found",
    image: "/items/bottle.svg",
  },
  {
    id: 3,
    title: "Student ID Card",
    category: "Documents",
    location: "Main Entrance",
    date: "2026-12-17",
    status: "Found",
    image: "/items/id-card.svg",
  },
  {
    id: 4,
    title: "Black Backpack",
    category: "Bags",
    location: "Building A",
    date: "2026-12-16",
    status: "Lost",
    image: "/items/backpack.svg",
  },
  {
    id: 5,
    title: "Silver Keys",
    category: "Accessories",
    location: "Computer Lab",
    date: "2026-12-15",
    status: "Found",
    image: "/items/keys.svg",
  },
  {
    id: 6,
    title: "Scientific Calculator",
    category: "Electronics",
    location: "Building A",
    date: "2026-12-14",
    status: "Lost",
    image: "/items/calculator.svg",
  },
  {
    id: 7,
    title: "Red Spiral Notebook",
    category: "Stationery",
    location: "IUS Library",
    date: "2026-12-12",
    status: "Found",
    image: "/items/notebook.svg",
  },
  {
    id: 8,
    title: "USB Flash Drive",
    category: "Electronics",
    location: "Computer Lab",
    date: "2026-12-13",
    status: "Found",
    image: "/items/usb-drive.svg",
  },
  {
    id: 9,
    title: "Library Card",
    category: "Documents",
    location: "Cafeteria",
    date: "2026-12-10",
    status: "Lost",
    image: "/items/id-card.svg",
  },
  {
    id: 10,
    title: "Blue Umbrella",
    category: "Accessories",
    location: "Main Entrance",
    date: "2026-12-11",
    status: "Lost",
    image: "/items/umbrella.svg",
  },
  {
    id: 11,
    title: "Laptop Backpack",
    category: "Bags",
    location: "Building B",
    date: "2026-12-09",
    status: "Found",
    image: "/items/backpack.svg",
  },
  {
    id: 12,
    title: "Keys with Yellow Tag",
    category: "Accessories",
    location: "IUS Library",
    date: "2026-12-08",
    status: "Lost",
    image: "/items/keys.svg",
  },
];
