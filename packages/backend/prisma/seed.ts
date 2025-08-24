const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const books = [
    { title: 'Atomic Habits', author: 'James Clear', status: 'COMPLETED' },
    { title: 'Deep Work', author: 'Cal Newport', status: 'READING' },
    { title: 'The Pragmatic Programmer', author: 'Andrew Hunt', status: 'WANT_TO_READ' },
    { title: 'Clean Code', author: 'Robert C. Martin', status: 'WANT_TO_READ' },
    { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', status: 'READING' },
  ];
  for (const b of books) {
    await prisma.book.create({ data: b as any });
  }
  console.log('Seeded books');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
