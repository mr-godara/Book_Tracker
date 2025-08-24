import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

  async findAll({ limit, offset, search, status, sortByStatus }: { limit: number; offset: number; search?: string; status?: string; sortByStatus?: 'asc' | 'desc' }) {
    const where: any = {};
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (status) {
      where.status = status as any;
    }
    const orderBy: any = sortByStatus ? { status: sortByStatus } : { createdAt: 'desc' };
    return this.prisma.book.findMany({ where, take: limit, skip: offset, orderBy });
  }

  async count({ search, status }: { search?: string; status?: string }) {
    const where: any = {};
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (status) {
      where.status = status as any;
    }
    return this.prisma.book.count({ where });
  }

  async create(dto: CreateBookDto) {
    return this.prisma.book.create({ data: { title: dto.title, author: dto.author, status: dto.status ?? 'WANT_TO_READ' } });
  }

  async updateStatus(id: string, status: 'COMPLETED' | 'READING' | 'WANT_TO_READ') {
    const exists = await this.prisma.book.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Book not found');
    return this.prisma.book.update({ where: { id }, data: { status } });
  }
}
