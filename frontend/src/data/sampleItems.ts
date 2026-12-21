export type Item = {
  id: number;
  title: string;
  category: string;
  location: string;
  date: string;
  status: "Lost" | "Found";
  image: string;
};

// Temporary fictional listings for Phase 1.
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
];
