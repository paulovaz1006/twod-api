import { Injectable } from "@nestjs/common";
import { InfoUser } from "src/entities/info-user.entity";
import { DataSource, Repository } from "typeorm";

@Injectable()
export class InfoUserRepository extends Repository<InfoUser> {
  constructor(private dataSource: DataSource) {
    super(InfoUser, dataSource.createEntityManager());
  }
}