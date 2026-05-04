import { uid } from './format.js';

export function seedExpenses() {
  const Y = new Date().getFullYear();
  const lastY = Y - 1;
  const make = (date, amount, category, vendor, description, reimbursed = false, photo = false) => ({
    id: uid(),
    date, amount, category, vendor, description,
    photoDataUrl: photo ? 'data:image/svg+xml;utf8,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="160" viewBox="0 0 120 160"><rect width="120" height="160" fill="#fff5e6"/><rect x="14" y="20" width="92" height="3" fill="#444"/><rect x="14" y="34" width="60" height="3" fill="#888"/><rect x="14" y="46" width="80" height="3" fill="#888"/><rect x="14" y="58" width="50" height="3" fill="#888"/><rect x="14" y="84" width="92" height="3" fill="#444"/><rect x="14" y="100" width="40" height="3" fill="#888"/><rect x="80" y="100" width="26" height="3" fill="#444"/><rect x="14" y="130" width="92" height="3" fill="#FF7A00"/></svg>`
    ) : null,
    photoType: photo ? 'image' : null,
    reimbursed,
    createdAt: new Date(date + 'T12:00:00').toISOString(),
  });
  return [
    make(`${Y}-04-28`, 28.43, 'Classroom Supplies', 'Target', 'Dry erase markers + sticky notes', false, true),
    make(`${Y}-04-21`, 14.99, 'Books & Curriculum', 'Scholastic', "Charlotte's Web - 3 copies"),
    make(`${Y}-04-14`, 119.00, 'Technology', 'Best Buy', 'USB-C hub for the iPad cart', false, true),
    make(`${Y}-04-09`, 6.50, 'Student Snacks & Food', "Trader Joe's", 'Pretzels for state-test week'),
    make(`${Y}-03-30`, 240.00, 'Professional Development', 'NCTM', 'Spring math conference fee', true),
    make(`${Y}-03-22`, 36.20, 'Art & Craft Materials', 'Michaels', 'Tempera paint set + brushes'),
    make(`${Y}-03-15`, 12.10, 'Printing & Copies', 'FedEx Office', 'Field trip permission slips'),
    make(`${Y}-03-04`, 22.80, 'Classroom Decor', 'Amazon', 'Spring bulletin board borders', false, true),
    make(`${Y}-02-26`, 9.99, 'Other', 'Dollar Tree', 'Storage bins'),
    make(`${Y}-02-12`, 47.50, 'Classroom Supplies', 'Staples', 'Reams of copy paper'),
    make(`${Y}-01-19`, 64.10, 'Books & Curriculum', 'Barnes & Noble', 'New nonfiction picture books'),
    make(`${Y}-01-08`, 8.75, 'Student Snacks & Food', 'Costco', 'Goldfish - return-from-break party'),
    make(`${lastY}-12-12`, 35.00, 'Classroom Decor', 'Hobby Lobby', 'Holiday garland'),
    make(`${lastY}-11-04`, 18.20, 'Art & Craft Materials', 'Michaels', 'Construction paper'),
    make(`${lastY}-10-15`, 88.00, 'Technology', 'Apple', 'Lightning cables - lost again'),
    make(`${lastY}-09-22`, 156.00, 'Professional Development', 'ASCD', 'Online literacy course', true),
    make(`${lastY}-09-03`, 215.40, 'Classroom Supplies', 'Lakeshore Learning', 'Back-to-school startup kit'),
  ];
}
