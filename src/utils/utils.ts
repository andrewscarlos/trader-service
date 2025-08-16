import * as bcrypt from 'bcrypt';

export class Util {
  private static readonly SALT_ROUNDS = 12;

  static async genSalt(): Promise<string> {
    return bcrypt.genSalt(this.SALT_ROUNDS);
  }

  static async encrypt(password: string, salt: string): Promise<string> {
    return bcrypt.hash(password, salt);
  }

  static async compare(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }
}
