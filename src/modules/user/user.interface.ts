import { UserDTO } from './user.dto';

export interface IUserService {
  create: (user: UserDTO) => Promise<UserDTO>;
}
