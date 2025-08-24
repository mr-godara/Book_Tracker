import { Body, Controller, Get, Post, Query, HttpCode, HttpStatus, Patch, Param } from '@nestjs/common';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { PaginationQueryDto } from './dto/pagination.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  async findAll(@Query() query: PaginationQueryDto) {
    const { limit = 50, offset = 0, search, status, sortByStatus } = query;
    const data = await this.booksService.findAll({ limit, offset, search, status, sortByStatus });
    const total = await this.booksService.count({ search, status });
    return { data, total };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateBookDto) {
    return this.booksService.create(dto);
  }

  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
    return this.booksService.updateStatus(id, dto.status);
  }
}
