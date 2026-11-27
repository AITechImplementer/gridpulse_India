// @ts-nocheck

export interface SignupDto {
  email: string;
  /** @minLength 8 */
  password: string;
  /** @minLength 1 */
  name: string;
}
