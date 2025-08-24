import { Test } from '@nestjs/testing';
import { BooksController } from './books.controller';
import { BooksService } from './books.service';

describe('BooksController', () => {
  let controller: BooksController;

  const svc = {
    findAll: jest.fn().mockResolvedValue([]),
    count: jest.fn().mockResolvedValue(0),
    create: jest.fn().mockResolvedValue({ id: '1', title: 'T', author: 'A', createdAt: new Date(), status: 'WANT_TO_READ' }),
  } as any;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [BooksController],
      providers: [{ provide: BooksService, useValue: svc }],
    }).compile();
    controller = module.get(BooksController);
  });

  it('returns data and total', async () => {
    (svc.findAll as jest.Mock).mockResolvedValueOnce([]);
    const res = await controller.findAll({});
    expect(res).toHaveProperty('data');
    expect(res).toHaveProperty('total');
  });
});
