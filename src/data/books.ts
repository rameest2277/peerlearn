import type { Book } from './types';

const img = {
  stack1: 'https://images.pexels.com/photos/7054526/pexels-photo-7054526.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  stack2: 'https://images.pexels.com/photos/3853463/pexels-photo-3853463.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  stack3: 'https://images.pexels.com/photos/5386433/pexels-photo-5386433.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  stack4: 'https://images.pexels.com/photos/4218982/pexels-photo-4218982.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  stack5: 'https://images.pexels.com/photos/9065298/pexels-photo-9065298.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  stack6: 'https://images.pexels.com/photos/32063096/pexels-photo-32063096.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  stack7: 'https://images.pexels.com/photos/38173017/pexels-photo-38173017.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  stack8: 'https://images.pexels.com/photos/9158358/pexels-photo-9158358.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  stack9: 'https://images.pexels.com/photos/9572701/pexels-photo-9572701.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  stack10: 'https://images.pexels.com/photos/17318699/pexels-photo-17318699.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  desk1: 'https://images.pexels.com/photos/32526792/pexels-photo-32526792.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  desk2: 'https://images.pexels.com/photos/5226070/pexels-photo-5226070.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  desk3: 'https://images.pexels.com/photos/6958552/pexels-photo-6958552.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  desk4: 'https://images.pexels.com/photos/5852303/pexels-photo-5852303.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  desk5: 'https://images.pexels.com/photos/327882/pexels-photo-327882.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  desk6: 'https://images.pexels.com/photos/7394021/pexels-photo-7394021.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  desk7: 'https://images.pexels.com/photos/4769474/pexels-photo-4769474.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  desk8: 'https://images.pexels.com/photos/1181594/pexels-photo-1181594.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  desk9: 'https://images.pexels.com/photos/36794065/pexels-photo-36794065.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  desk10: 'https://images.pexels.com/photos/3862153/pexels-photo-3862153.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
};

export const books: Book[] = [
  { id: 'b1', title: 'Introduction to Algorithms', author: 'Cormen, Leiserson, Rivest, Stein', courseCode: 'CS301', price: 650, condition: 5, sellerId: 's1', images: [img.stack1, img.desk1, img.desk2], imageLabels: [], description: 'Classic CLRS. Hardback, 3rd edition. No markings inside. Barely used during one semester.', distanceKm: 1.2, listedDate: '2026-08-10', edition: '3rd Edition', category: 'Computer Science' },
  { id: 'b2', title: 'Data Structures and Algorithms in Python', author: 'Goodrich, Tamassia, Goldwasser', courseCode: 'CS201', price: 420, condition: 4, sellerId: 's1', images: [img.stack2, img.desk3], imageLabels: [], description: 'Clean copy with light shelf wear on the cover. All pages intact.', distanceKm: 1.2, listedDate: '2026-08-08', edition: '1st Edition', category: 'Computer Science' },
  { id: 'b3', title: 'Operating System Concepts', author: 'Silberschatz, Galvin, Gagne', courseCode: 'CS401', price: 550, condition: 4, sellerId: 's1', images: [img.stack3, img.desk4], imageLabels: [], description: 'Dinosaur book. Minor highlighter on first three chapters only.', distanceKm: 1.2, listedDate: '2026-08-05', edition: '10th Edition', category: 'Computer Science' },
  { id: 'b4', title: 'Engineering Mechanics: Dynamics', author: 'Hibbeler', courseCode: 'ME202', price: 480, condition: 5, sellerId: 's2', images: [img.stack4, img.desk5], imageLabels: [], description: 'Like new. Solutions manual included as a PDF on request.', distanceKm: 3.5, listedDate: '2026-08-12', edition: '14th Edition', category: 'Mechanical' },
  { id: 'b5', title: 'Fluid Mechanics', author: 'Frank White', courseCode: 'ME305', price: 510, condition: 3, sellerId: 's2', images: [img.stack5, img.desk6], imageLabels: [], description: 'Used heavily for one semester. Some pencil notes in margins, otherwise solid.', distanceKm: 3.5, listedDate: '2026-08-01', edition: '8th Edition', category: 'Mechanical' },
  { id: 'b6', title: 'Thermodynamics: An Engineering Approach', author: 'Cengel, Boles', courseCode: 'ME210', price: 590, condition: 4, sellerId: 's2', images: [img.stack6, img.desk7], imageLabels: [], description: 'Clean, no tears. Spine slightly bent from carrying in backpack.', distanceKm: 3.5, listedDate: '2026-08-09', edition: '9th Edition', category: 'Mechanical' },
  { id: 'b7', title: 'Digital Design', author: 'Morris Mano, Michael Ciletti', courseCode: 'EC301', price: 380, condition: 4, sellerId: 's3', images: [img.stack7, img.desk8], imageLabels: [], description: 'Good condition. A few dog-eared pages. Great for gate-level logic prep.', distanceKm: 8.0, listedDate: '2026-08-06', edition: '6th Edition', category: 'Electronics' },
  { id: 'b8', title: 'Signals and Systems', author: 'Oppenheim, Willsky', courseCode: 'EC302', price: 460, condition: 5, sellerId: 's3', images: [img.stack8, img.desk9], imageLabels: [], description: 'Excellent condition. Only opened during exam week. No annotations.', distanceKm: 8.0, listedDate: '2026-08-11', edition: '2nd Edition', category: 'Electronics' },
  { id: 'b9', title: 'Microelectronic Circuits', author: 'Sedra, Smith', courseCode: 'EC401', price: 620, condition: 3, sellerId: 's3', images: [img.stack9, img.desk10], imageLabels: [], description: 'Sedra/Smith classic. Some highlighting in chapters 4-6. Binding is intact.', distanceKm: 8.0, listedDate: '2026-07-28', edition: '7th Edition', category: 'Electronics' },
  { id: 'b10', title: 'Principles of Economics', author: 'Mankiw', courseCode: 'ECO101', price: 350, condition: 5, sellerId: 's4', images: [img.stack10, img.desk1], imageLabels: [], description: 'Pristine. Bought it, never opened it. Selling for a friend.', distanceKm: 12.4, listedDate: '2026-08-13', edition: '8th Edition', category: 'Economics' },
  { id: 'b11', title: 'Macroeconomics', author: 'Dornbusch, Fischer, Startz', courseCode: 'ECO201', price: 300, condition: 4, sellerId: 's4', images: [img.stack1, img.desk2], imageLabels: [], description: 'Light wear on cover. Notes in pencil, easily erasable.', distanceKm: 12.4, listedDate: '2026-08-07', edition: '13th Edition', category: 'Economics' },
  { id: 'b12', title: 'Indian Economy', author: 'Ramesh Singh', courseCode: 'ECO305', price: 280, condition: 4, sellerId: 's4', images: [img.stack2, img.desk3], imageLabels: [], description: 'Latest edition. Great for UPSC prep too. Minimal usage.', distanceKm: 12.4, listedDate: '2026-08-04', edition: '15th Edition', category: 'Economics' },
  { id: 'b13', title: 'Computer Organization and Design', author: 'Patterson, Hennessy', courseCode: 'CS302', price: 540, condition: 5, sellerId: 's5', images: [img.stack3, img.desk4], imageLabels: [], description: 'RISC-V edition. Like new, no marks. Includes companion CD.', distanceKm: 25.0, listedDate: '2026-08-14', edition: '6th Edition', category: 'Computer Science' },
  { id: 'b14', title: 'Database System Concepts', author: 'Silberschatz, Korth, Sudarshan', courseCode: 'CS303', price: 470, condition: 4, sellerId: 's5', images: [img.stack4, img.desk5], imageLabels: [], description: 'Solid copy. A few practice problems solved in pencil.', distanceKm: 25.0, listedDate: '2026-08-03', edition: '7th Edition', category: 'Computer Science' },
  { id: 'b15', title: 'Computer Networks', author: 'Andrew Tanenbaum', courseCode: 'CS304', price: 430, condition: 3, sellerId: 's5', images: [img.stack5, img.desk6], imageLabels: [], description: 'Well-loved. Spine creased, some coffee stains on back cover. Pages all readable.', distanceKm: 25.0, listedDate: '2026-07-25', edition: '5th Edition', category: 'Computer Science' },
  { id: 'b16', title: 'Linear Algebra and Its Applications', author: 'Gilbert Strang', courseCode: 'MA201', price: 390, condition: 5, sellerId: 's1', images: [img.stack6, img.desk7], imageLabels: [], description: 'Hardcover. Excellent condition. Great companion to MIT OCW lectures.', distanceKm: 1.2, listedDate: '2026-08-15', edition: '4th Edition', category: 'Mathematics' },
  { id: 'b17', title: 'Probability and Statistics for Engineers', author: 'Walpole, Myers, Myers, Ye', courseCode: 'MA301', price: 360, condition: 4, sellerId: 's2', images: [img.stack7, img.desk8], imageLabels: [], description: 'Clean copy. Formula table on inside cover hand-written, very neat.', distanceKm: 3.5, listedDate: '2026-08-02', edition: '9th Edition', category: 'Mathematics' },
  { id: 'b18', title: 'Discrete Mathematics and Its Applications', author: 'Kenneth Rosen', courseCode: 'CS205', price: 440, condition: 4, sellerId: 's3', images: [img.stack8, img.desk9], imageLabels: [], description: 'Good condition. Some notes in the graph theory chapter only.', distanceKm: 8.0, listedDate: '2026-08-08', edition: '8th Edition', category: 'Computer Science' },
  { id: 'b19', title: 'Engineering Electromagnetics', author: 'David K. Cheng', courseCode: 'EC305', price: 410, condition: 3, sellerId: 's3', images: [img.stack9, img.desk10], imageLabels: [], description: 'Used but fully usable. Cover has a crease. All chapters complete.', distanceKm: 8.0, listedDate: '2026-07-30', edition: '8th Edition', category: 'Electronics' },
  { id: 'b20', title: 'Organic Chemistry', author: 'Clayden, Greeves, Warren', courseCode: 'CH201', price: 520, condition: 5, sellerId: 's4', images: [img.stack10, img.desk1], imageLabels: [], description: 'Beautiful hardcover, barely used. Perfect for a serious chemistry student.', distanceKm: 12.4, listedDate: '2026-08-12', edition: '2nd Edition', category: 'Chemistry' },
];

export const getBookById = (id: string): Book | undefined =>
  books.find((b) => b.id === id);

export const getBooksBySeller = (sellerId: string): Book[] =>
  books.filter((b) => b.sellerId === sellerId);

export const uniqueCourseCodes = (): string[] =>
  Array.from(new Set(books.map((b) => b.courseCode))).sort();
