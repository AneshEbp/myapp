import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Report } from './reports.entity';
import { MaxKey, Repository } from 'typeorm';
import { CreateReportDto } from './dtos/create-report.dto';
import { User } from 'src/users/user.entity';
import { GetEstimateDto } from './dtos/get-estimate.dto';

@Injectable()
export class ReportsService {
  constructor(@InjectRepository(Report) private repo: Repository<Report>) {}
  create(reportDto: CreateReportDto, user: User) {
    const report = this.repo.create(reportDto);
    report.user = user;
    return this.repo.save(report);
  }

  async changeApproval(id: string, approved: boolean) {
    let userId = parseInt(id);
    const report = await this.repo.findOne({ where: { id: userId } });

    if (!report) {
      throw new NotFoundException('report not found');
    }

    report.approved = approved;
    return this.repo.save(report);
  }

  async createEstimate(estimateDto: GetEstimateDto) {
    return this.repo
      .createQueryBuilder()
      .select('AVG(price)', 'price')
      .where('make =:make', { make: estimateDto.make })
      .andWhere('model=:model', { model: estimateDto.model })
      .andWhere('lng -:lng BETWEEN -5 and 5', { lng: estimateDto.lng })
      .andWhere('lat -:lat BETWEEN -5 and 5', { lat: estimateDto.lat })
      .andWhere('year -:year BETWEEN -3 and 3', { year: estimateDto.year })
      .orderBy('ABS(mileage -:mileage)', 'DESC')
      .setParameters({ mileage: estimateDto.mileage })
      .limit(3)
      .getRawOne();
  }
}
