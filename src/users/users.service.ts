import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  create(email: string, password: string) {
    const user = this.repo.create({ email, password });
    return this.repo.save(user);
  }

  async findOne(id: number) {
    if (!id) {
      return null;
    }
    const user = await this.repo.findOne({ where: { id } });

    return user;
  }

  find(email: string) {
    return this.repo.find({ where: { email } });
  }

  async update(id: number, attrs: Partial<User>) {
    let user = await this.repo.findOne({ where: { id } });
    if (!user) {
      throw new Error('user not found');
    }
    console.log(user, attrs);
    Object.assign(user, attrs);
    const changed = await this.repo.save(user);
    console.log(changed);
    return changed;
  }
  async remove(id: number) {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) {
      throw new Error('user not found'); // or throw NotFoundException
    }
    return this.repo.remove(user);
  }
}
