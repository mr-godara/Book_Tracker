import { Test } from '@nestjs/testing';
import { BooksService } from './books.service';
import { PrismaService } from '../prisma/prisma.service';

describe('BooksService', () => {
  let service: BooksService;

  const prisma = {
    book: {
      findMany: jest.fn().mockResolvedValue([]),
      count: jest.fn().mockResolvedValue(0),
      create: jest.fn().mockImplementation(({ data }) => Promise.resolve({ id: '1', createdAt: new Date(), ...data })),
      findUnique: jest.fn().mockResolvedValue({ id: '1' }),
      update: jest.fn().mockImplementation(({ data }) => Promise.resolve({ id: '1', ...data })),
    },
  } as any;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [BooksService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = module.get(BooksService);
  });

  it('creates a book with default status', async () => {
    const b = await service.create({ title: 'T', author: 'A' });
    expect(b.status).toBe('WANT_TO_READ');
  });
});
